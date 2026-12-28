"""Talks to an AI model for open questions. Calories and safety limits always come from the app, not from the model."""
import json
import re
import urllib.error
import urllib.request
from pathlib import Path

PROVIDERS = {
    "ollama": {"url": "http://127.0.0.1:11434/v1/chat/completions", "model": "llama3.1", "key": False},
    "gemini": {"url": "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", "model": "gemini-flash-latest", "key": True},
    "groq": {"url": "https://api.groq.com/openai/v1/chat/completions", "model": "openai/gpt-oss-120b", "key": True},
}

# How he talks and what he can do is written once, for the website and for the laptop: web/api/_chat.mjs
_CHAT = (Path(__file__).resolve().parent.parent / "web" / "api" / "_chat.mjs").read_text("utf-8")
RULES = re.search(r"export const rules = `(.*?)`;", _CHAT, re.S).group(1)
TYPES = re.findall(r"'(\w+)'", re.search(r"const TYPES = \[(.*?)\]", _CHAT, re.S).group(1))


class AssistantError(Exception):
    pass


def chosen(saved: dict, env_file) -> dict:
    """What the person set up in More, otherwise the keys in the .env file next to the app."""
    if saved.get("provider"):
        return saved
    try:
        lines = [line.split("=", 1) for line in env_file.read_text("utf-8").splitlines() if "=" in line and not line.startswith("#")]
    except OSError:
        return saved
    env = {name.strip(): value.strip().strip("\"'") for name, value in lines}
    # Groq (AI_KEY) is the main service. Gemini answers when Groq cannot.
    gemini = {"provider": "gemini", "key": env["GEMINI_KEY"]} if env.get("GEMINI_KEY") else {}
    if env.get("AI_KEY") and env.get("AI_PROVIDER") in PROVIDERS:
        return {"provider": env["AI_PROVIDER"], "key": env["AI_KEY"], "next": gemini}
    return gemini or saved


def ask(config: dict, question: str, facts: str, history: list, opener=urllib.request.urlopen) -> dict:
    try:
        return _ask(config, question, facts, history, opener)
    except AssistantError:
        if not config.get("next"):
            raise
        return _ask(config["next"], question, facts, history, opener)


def _ask(config: dict, question: str, facts: str, history: list, opener) -> dict:
    provider = PROVIDERS.get(config.get("provider", ""))
    if not provider:
        raise AssistantError("I can only answer from your plan. You can connect a service for more answers in More.")
    if provider["key"] and not config.get("key"):
        raise AssistantError("Add the free key in More first.")
    messages = [{"role": "system", "content": f"{RULES}\n\nAPP FACTS\n{facts[:7000]}"}]
    talk = [turn for turn in history if turn.get("role") in ("user", "assistant") and turn.get("text")][-12:]
    for left, turn in zip(range(len(talk), 0, -1), talk):  # the talk so far, the newest part in full
        messages.append({"role": turn["role"], "content": str(turn["text"])[:1400 if left <= 4 else 300]})
    messages.append({"role": "user", "content": question[:1500]})
    headers = {"Content-Type": "application/json", "User-Agent": "inshapedaily"}
    if provider["key"]:
        headers["Authorization"] = f"Bearer {config['key']}"
    body = json.dumps({"model": config.get("model") or provider["model"], "messages": messages, "temperature": 0.6, "max_tokens": 1500, **({} if config["provider"] == "ollama" else {"reasoning_effort": "low"})}).encode()
    try:
        with opener(urllib.request.Request(provider["url"], body, headers), timeout=90) as reply:
            text = json.load(reply)["choices"][0]["message"]["content"] or ""
    except urllib.error.HTTPError as error:
        raise AssistantError(_explain(error.code)) from error
    except (urllib.error.URLError, TimeoutError, OSError) as error:
        where = "Ollama is not running on this laptop." if config["provider"] == "ollama" else "I could not get an answer. Check the internet."
        raise AssistantError(where) from error
    except (KeyError, IndexError, TypeError, ValueError) as error:
        raise AssistantError("I got an answer I could not read. Please try again.") from error
    return parse(text)


def _explain(code: int) -> str:
    if code in (400, 401, 403):
        return "The key was not accepted. Check it in More."
    if code == 404:
        return "This model was not found. Check the model name in More."
    if code == 429:
        return "The free answers are used up for now. Try again in a while."
    return "The answers do not work right now. Try again in a while."


def parse(text: str) -> dict:
    """Reads the model's JSON, and keeps only actions that make sense."""
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()
    start, end = text.find("{"), text.rfind("}")
    try:
        data = json.loads(text[start:end + 1])
        reply = str(data["reply"]).strip()
    except (ValueError, KeyError, TypeError):
        cut = re.search(r'"reply"\s*:\s*"((?:[^"\\]|\\.)*)', text)  # the answer was cut off in the middle
        words = re.sub(r"\\(.)", r"\1", cut.group(1).replace("\\n", "\n")) if cut else text
        return {"reply": _whole(words) or "I have no answer for that.", "actions": []}
    actions = []
    for item in data.get("actions") or []:
        action = _clean(item) if isinstance(item, dict) else None
        if action:
            actions.append(action)
    return {"reply": reply, "actions": actions[:8]}


def _whole(text: str) -> str:
    """An answer that was cut off ends with its last full sentence."""
    text = text.strip()
    ends = [text.rfind(mark) for mark in ".!?।…"]
    return text if max(ends) < 0 or max(ends) >= len(text) - 3 else text[:max(ends) + 1]


def _number(value, low, high):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if low <= number <= high else None


def _clean(item: dict):
    kind = item.get("type")
    day = {"day": item["day"]} if re.fullmatch(r"yesterday|\d{4}-\d\d-\d\d", str(item.get("day", ""))) else {}
    if kind == "water" and (ml := _number(item.get("ml"), 50, 3000)):
        return {"type": "water", "ml": round(ml), **day}
    if kind == "weight" and (kg := _number(item.get("kg"), 25, 300)):
        return {"type": "weight", "kg": round(kg, 1), **day}
    if kind == "food" and (kcal := _number(item.get("kcal"), 1, 3000)) and item.get("name"):
        meal = item.get("meal") if item.get("meal") in ("breakfast", "lunch", "snack", "dinner") else "snack"
        return {"type": "food", "name": str(item["name"])[:60], "kcal": round(kcal), "protein": round(_number(item.get("protein"), 0, 300) or 0, 1), "meal": meal,
                **({"qty": qty} if (qty := _number(item.get("qty"), 0.25, 20)) and qty != 1 else {}), **day}
    if kind in ("water", "weight", "food") or kind not in TYPES:
        return None
    # The app checks the rest itself (js/doings.js). Here it only stays small and plain.
    return {str(k)[:20]: v[:80] if isinstance(v, str) else v for k, v in list(item.items())[:12] if isinstance(v, (str, int, float, bool))}
