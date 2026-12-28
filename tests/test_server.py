import gzip
import json
import sqlite3
import threading
import urllib.error
import urllib.request

import pytest

from server import app, assistant, store
from server.store import Store


@pytest.fixture
def server(tmp_path):
    running = app.Server(("127.0.0.1", 0), Store(tmp_path))
    threading.Thread(target=running.serve_forever, daemon=True).start()
    yield running
    running.shutdown()


def call(server, path, data=None, headers=None, host=None):
    request = urllib.request.Request(f"http://127.0.0.1:{server.server_port}{path}", json.dumps(data).encode() if data is not None else None)
    if data is not None:
        request.add_header("X-App", "inshapedaily")
    for name, value in (headers or {}).items():
        request.add_header(name, value)
    if host:
        request.add_header("Host", host)
    try:
        with urllib.request.urlopen(request) as reply:
            return reply.status, reply.read(), reply.headers
    except urllib.error.HTTPError as error:
        return error.code, error.read(), error.headers


@pytest.fixture
def phone(monkeypatch):
    """Makes every request look like it comes from a phone on the Wi-Fi."""
    monkeypatch.setattr(app.Handler, "on_laptop", property(lambda self: False))


def record(name, updated, **data):
    return {"id": name, "kind": "weight", "updated": updated, "data": data}


def test_the_newest_edit_wins_on_both_devices(server):
    call(server, "/api/sync", {"cursor": 0, "changes": [record("a", 10, kg=70)]})
    call(server, "/api/sync", {"cursor": 0, "changes": [record("a", 5, kg=99)]})
    out = json.loads(call(server, "/api/sync", {"cursor": 0, "changes": []})[1])
    assert [r["data"]["kg"] for r in out["records"]] == [70]
    again = json.loads(call(server, "/api/sync", {"cursor": out["cursor"], "changes": []})[1])
    assert again["records"] == []


def test_a_lost_file_asks_the_device_to_send_everything(server):
    assert json.loads(call(server, "/api/sync", {"cursor": 7, "changes": []})[1])["reset"]


def test_a_phone_needs_the_code(server, phone):
    assert call(server, "/api/sync", {"cursor": 0, "changes": []})[0] == 401
    assert call(server, "/api/phone")[0] == 403
    assert call(server, "/api/ai")[0] == 403
    code = server.code.value
    status, _, headers = call(server, "/api/pair", {"code": code})
    assert status == 200
    cookie = headers["Set-Cookie"].split(";")[0]
    assert "HttpOnly" in headers["Set-Cookie"]
    assert call(server, "/api/sync", {"cursor": 0, "changes": []}, {"Cookie": cookie})[0] == 200
    assert call(server, "/api/ai", {"provider": "groq"}, {"Cookie": cookie})[0] == 403
    assert call(server, "/api/pair", {"code": code})[0] == 403  # a code works once
    server.store.forget_phones()
    assert call(server, "/api/sync", {"cursor": 0, "changes": []}, {"Cookie": cookie})[0] == 401


def test_guessing_the_code_is_stopped(server, phone):
    for _ in range(5):
        assert call(server, "/api/pair", {"code": "x"})[0] == 403
    assert call(server, "/api/pair", {"code": server.code.value})[0] == 429


def test_other_websites_are_refused(server):
    assert call(server, "/api/hello", host="evil.example")[0] == 403
    assert call(server, "/api/sync", {"cursor": 0, "changes": []}, {"X-App": "no"})[0] == 403


def test_files_outside_the_app_are_not_served(server):
    assert call(server, "/")[0] == 200
    for path in ("/../server/app.py", "/%2e%2e/server/app.py", "/../data/inshapedaily.db", "//etc/passwd"):
        assert call(server, path)[0] == 404


def test_code_is_sent_packed_and_pictures_are_kept(server):
    _, plain, plain_head = call(server, "/js/app.js")
    _, small, small_head = call(server, "/js/app.js", headers={"Accept-Encoding": "gzip"})
    assert small_head["Content-Encoding"] == "gzip" and "Content-Encoding" not in plain_head
    assert gzip.decompress(small) == plain
    _, _, head = call(server, "/img/food/chole.webp")
    assert head["Content-Type"] == "image/webp" and "max-age" in head["Cache-Control"]


def test_the_key_is_never_shown(server):
    call(server, "/api/ai", {"provider": "groq", "key": "secret-key"})
    status, body, _ = call(server, "/api/ai")
    assert status == 200 and b"secret-key" not in body and json.loads(body)["hasKey"]


def test_bad_requests_get_a_clear_answer(server):
    assert call(server, "/api/sync", {"cursor": "x", "changes": []})[0] == 400
    assert call(server, "/api/sync", {"cursor": 0, "changes": [{"id": 1}]})[0] == 400


class Reply:
    def __init__(self, content):
        self.content = content

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def read(self, *_):
        return json.dumps({"choices": [{"message": {"content": self.content}}]}).encode()


def test_the_assistant_gets_the_rules_and_the_facts():
    seen = {}

    def opener(request, timeout):
        seen.update(json.loads(request.data), auth=request.headers.get("Authorization"))
        return Reply('```json\n{"reply": "Eat dal.", "actions": [{"type": "water", "ml": 250}, {"type": "weight", "kg": 9000}, {"type": "hack"}]}\n```')

    out = assistant.ask({"provider": "groq", "key": "k"}, "hi", "Diet: veg", [], opener)
    assert out == {"reply": "Eat dal.", "actions": [{"type": "water", "ml": 250}]}
    assert "Diet: veg" in seen["messages"][0]["content"] and "never mention egg" in seen["messages"][0]["content"]
    assert seen["auth"] == "Bearer k"


def test_a_plain_answer_still_works():
    assert assistant.parse("Drink water.") == {"reply": "Drink water.", "actions": []}


def test_a_cut_answer_ends_with_a_full_sentence():
    assert assistant.parse('{"reply": "Eat dal. Then take a wal')["reply"] == "Eat dal."


def test_a_missing_key_is_explained():
    with pytest.raises(assistant.AssistantError, match="key"):
        assistant.ask({"provider": "gemini"}, "hi", "", [])


def test_gemini_answers_when_groq_cannot(tmp_path):
    env = tmp_path / ".env"
    env.write_text("AI_PROVIDER=groq\nAI_KEY=a\nGEMINI_KEY=b\n")
    config = assistant.chosen({}, env)
    assert config["provider"] == "groq"
    asked = []

    def opener(request, timeout):
        asked.append(request.full_url)
        if "groq" in request.full_url:
            raise urllib.error.HTTPError(request.full_url, 429, "", {}, None)
        return Reply("Drink water.")

    assert assistant.ask(config, "hi", "", [], opener)["reply"] == "Drink water."
    assert ["groq" in url for url in asked] == [True, False]


def test_entries_from_before_the_new_name_are_kept(tmp_path):
    old = Store(tmp_path)
    old.sync(0, [record("a", 5, kg=61)])
    old.db.close()
    (tmp_path / store.FILE).rename(tmp_path / store.OLD_FILE)

    assert Store(tmp_path).sync(0, [])["records"] == [record("a", 5, kg=61)]
    assert not (tmp_path / store.OLD_FILE).exists()


def test_the_old_file_is_not_moved_while_the_app_still_uses_it(tmp_path):
    running = Store(tmp_path)
    (tmp_path / store.FILE).rename(tmp_path / store.OLD_FILE)
    for side in ("-wal", "-shm"):
        (tmp_path / (store.FILE + side)).rename(tmp_path / (store.OLD_FILE + side))
    running.db.close()
    running = sqlite3.connect(tmp_path / store.OLD_FILE)
    running.execute("SELECT * FROM records").fetchall()

    with pytest.raises(store.StoreInUse):
        Store(tmp_path)
    assert (tmp_path / store.OLD_FILE).exists() and not (tmp_path / store.FILE).exists()


def test_a_phone_connected_before_the_new_name_stays_connected(server, phone):
    token = server.store.add_phone()
    reply = call(server, "/api/hello", headers={"Cookie": f"{app.OLD_COOKIE}={token}"})
    assert json.loads(reply[1])["trusted"] is True


def test_a_file_that_did_not_change_is_not_sent_again(server):
    status, body, headers = call(server, "/js/ui.js")
    assert status == 200 and body
    again = call(server, "/js/ui.js", headers={"If-None-Match": headers["ETag"]})
    assert again[0] == 304 and not again[1]
    assert call(server, "/js/ui.js", headers={"If-None-Match": '"old"'})[0] == 200
