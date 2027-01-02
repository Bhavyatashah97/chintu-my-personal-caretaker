"""The small server that runs on the laptop. It gives the app to the laptop and the phone and keeps their data the same.

It needs only Python, no extra packages.
"""
import argparse
import gzip
import hmac
import ipaddress
import json
import mimetypes
import secrets
import socket
import threading
import time
import webbrowser
from functools import lru_cache
from http.cookies import CookieError, SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

from . import assistant
from .store import Store, StoreInUse

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
ENV = ROOT / ".env"
COOKIE = "inshapedaily"
OLD_COOKIE = "sehat"  # phones connected under the app's first name
MAX_BODY = 5_000_000
TYPES = {".js": "text/javascript", ".mjs": "text/javascript", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png"}
POLICY = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self' https://apis.google.com; frame-src https://health-app-18849.firebaseapp.com; connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com; worker-src 'self'; media-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
NOTHING = "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), display-capture=(), browsing-topics=()"  # the app needs none of these


@lru_cache(maxsize=100)
def _packed(path: Path, changed: int) -> bytes:
    """A file in its small form. `changed` is the time of its last change, so an edited file is packed again."""
    return gzip.compress(path.read_bytes(), 6)


def home_address() -> str:
    """This laptop's address on the home Wi-Fi. No data is sent to find it."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        try:
            probe.connect(("10.255.255.255", 1))
            return probe.getsockname()[0]
        except OSError:
            return "127.0.0.1"


class PairCode:
    """A six digit code shown on the laptop. The phone types it once. It changes after five wrong tries."""

    def __init__(self):
        self.lock = threading.Lock()
        self.blocked_until = 0.0
        self.new()

    def new(self):
        self.value = f"{secrets.randbelow(1_000_000):06d}"
        self.wrong = 0

    def check(self, typed: str) -> str:
        with self.lock:
            if time.monotonic() < self.blocked_until:
                return "wait"
            if hmac.compare_digest(self.value.encode(), typed.encode()):
                self.new()
                return "ok"
            self.wrong += 1
            if self.wrong >= 5:
                self.new()
                self.blocked_until = time.monotonic() + 60
            return "wrong"


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, address, store: Store):
        super().__init__(address, Handler)
        self.store = store
        self.code = PairCode()


class Handler(BaseHTTPRequestHandler):
    server: Server
    protocol_version = "HTTP/1.1"
    timeout = 60

    def log_message(self, *args):
        pass

    # Who is asking?
    @property
    def on_laptop(self) -> bool:
        return self.client_address[0] in ("127.0.0.1", "::1") and self._host() in ("localhost", "127.0.0.1")

    def _host(self) -> str:
        return (self.headers.get("Host") or "").rsplit(":", 1)[0].lower()

    def _host_ok(self) -> bool:
        # Refuses web pages that point their own name at this laptop. Plain addresses are safe.
        host, name = self._host(), socket.gethostname().lower()
        try:
            return bool(ipaddress.ip_address(host.strip("[]")))
        except ValueError:
            return host in ("localhost", name, f"{name}.local")

    @property
    def trusted(self) -> bool:
        if self.on_laptop:
            return True
        try:
            cookies = SimpleCookie(self.headers.get("Cookie") or "")
        except CookieError:
            return False
        cookie = cookies.get(COOKIE) or cookies.get(OLD_COOKIE)
        return bool(cookie) and self.server.store.knows_phone(cookie.value)

    # Answers
    def _send(self, status: int, body: bytes, kind: str, extra: dict | None = None):
        self.send_response(status)
        if status != 304:
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Content-Security-Policy", POLICY)
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Permissions-Policy", NOTHING)
        self.send_header("Cross-Origin-Opener-Policy", "same-origin-allow-popups")
        for name, value in {"Cache-Control": "no-cache", **(extra or {})}.items():
            self.send_header(name, value)
        self.end_headers()
        if self.command != "HEAD" and status != 304:
            self.wfile.write(body)

    def _json(self, data, status: int = 200, extra: dict | None = None):
        self._send(status, json.dumps(data, ensure_ascii=False).encode(), "application/json; charset=utf-8", extra)

    def do_GET(self):
        if not self._host_ok():
            return self._json({"error": "Unknown address"}, 403)
        path = unquote(urlsplit(self.path).path)
        if path == "/api/hello":
            config = assistant.chosen(self.server.store.setting("ai", {}), ENV)
            return self._json({"app": "inshapedaily", "trusted": self.trusted, "laptop": self.on_laptop,
                               "ai": config.get("provider", "") if self.trusted else ""})
        if path == "/api/phone":
            if not self.on_laptop:
                return self._json({"error": "Open this on the laptop"}, 403)
            address = f"http://{home_address()}:{self.server.server_port}"
            return self._json({"address": address, "code": self.server.code.value, "phones": self.server.store.phone_count()})
        if path == "/api/ai":
            if not self.on_laptop:
                return self._json({"error": "Open this on the laptop"}, 403)
            config = self.server.store.setting("ai", {})
            return self._json({"provider": config.get("provider", ""), "model": config.get("model", ""), "hasKey": bool(config.get("key"))})
        if path.startswith("/api/"):
            return self._json({"error": "Not found"}, 404)
        return self._file(path)

    do_HEAD = do_GET

    def _file(self, path: str):
        target = (WEB / path.lstrip("/")).resolve()
        if path.endswith("/") or path == "":
            target = WEB / "index.html"
        if not target.is_relative_to(WEB) or not target.is_file():
            return self._send(404, b"Not found", "text/plain")
        kind = TYPES.get(target.suffix) or mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        if kind.startswith("text/") or kind.endswith("json"):
            kind += "; charset=utf-8"
        # Pictures and fonts stay the same, so the browser may keep them for a week
        extra = {"Cache-Control": "public, max-age=604800"} if target.suffix in {".webp", ".woff2", ".png", ".mp3"} else {}
        # The browser asks if a file is new. When it is not, nothing is sent again.
        info = target.stat()
        extra["ETag"] = f'"{info.st_mtime_ns:x}-{info.st_size:x}"'
        if self.headers.get("If-None-Match") == extra["ETag"]:
            return self._send(304, b"", kind, extra)
        body = target.read_bytes()
        # Code and styles are sent packed, so a phone gets a quarter of the size
        if target.suffix in {".js", ".mjs", ".css", ".html", ".svg"} and "gzip" in self.headers.get("Accept-Encoding", ""):
            body = _packed(target, info.st_mtime_ns)
            extra |= {"Content-Encoding": "gzip", "Vary": "Accept-Encoding"}
        return self._send(200, body, kind, extra)

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            size = -1
        if size < 0 or size > MAX_BODY:
            self.close_connection = True
            return self._json({"error": "Too much data"}, 413)
        raw = self.rfile.read(size)
        # The extra header stops other websites from sending requests in the person's name.
        if not self._host_ok() or self.headers.get("X-App") != "inshapedaily":
            return self._json({"error": "Not allowed"}, 403)
        try:
            data = json.loads(raw or b"{}")
            if not isinstance(data, dict):
                raise ValueError
        except ValueError:
            return self._json({"error": "Could not read that"}, 400)
        path = urlsplit(self.path).path
        if path == "/api/pair":
            return self._pair(data)
        if not self.trusted:
            return self._json({"error": "Connect this phone first"}, 401)
        if path == "/api/sync":
            return self._sync(data)
        if path == "/api/ask":
            return self._ask(data)
        if path in ("/api/ai", "/api/forget"):
            if not self.on_laptop:
                return self._json({"error": "Open this on the laptop"}, 403)
            return self._save_ai(data) if path == "/api/ai" else self._forget()
        return self._json({"error": "Not found"}, 404)

    def _pair(self, data):
        result = self.server.code.check(str(data.get("code", "")))
        if result == "ok":
            cookie = f"{COOKIE}={self.server.store.add_phone()}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict"
            return self._json({"ok": True}, extra={"Set-Cookie": cookie})
        message = "Too many tries. Wait one minute." if result == "wait" else "That code is not right. Check it on the laptop."
        return self._json({"error": message}, 429 if result == "wait" else 403)

    def _sync(self, data):
        cursor, changes = data.get("cursor", 0), data.get("changes", [])
        good = isinstance(cursor, int) and isinstance(changes, list) and all(
            isinstance(r, dict) and isinstance(r.get("id"), str) and isinstance(r.get("updated"), int) for r in changes)
        if not good:
            return self._json({"error": "Could not read that"}, 400)
        return self._json(self.server.store.sync(cursor, changes))

    def _ask(self, data):
        history = data.get("history") if isinstance(data.get("history"), list) else []
        try:
            return self._json(assistant.ask(assistant.chosen(self.server.store.setting("ai", {}), ENV), str(data.get("question", "")), str(data.get("facts", "")),
                                            [h for h in history if isinstance(h, dict)]))
        except assistant.AssistantError as error:
            return self._json({"error": str(error)}, 502)

    def _save_ai(self, data):
        provider = str(data.get("provider", ""))
        if provider and provider not in assistant.PROVIDERS:
            return self._json({"error": "Unknown service"}, 400)
        old = self.server.store.setting("ai", {})
        key = str(data.get("key", "")).strip() or (old.get("key", "") if old.get("provider") == provider else "")
        self.server.store.save_setting("ai", {"provider": provider, "model": str(data.get("model", "")).strip()[:80], "key": key})
        return self._json({"ok": True})

    def _forget(self):
        self.server.store.forget_phones()
        self.server.code.new()
        return self._json({"ok": True})


def main():
    parser = argparse.ArgumentParser(description="Start In Shape Daily on this laptop")
    parser.add_argument("--port", type=int, default=8020)
    parser.add_argument("--data", type=Path, default=ROOT / "data")
    parser.add_argument("--laptop-only", action="store_true", help="do not let phones on the Wi-Fi connect")
    parser.add_argument("--no-browser", action="store_true")
    options = parser.parse_args()
    try:
        store = Store(options.data)
    except StoreInUse:
        raise SystemExit("\n  The app is already open in another black window. Close that window, then start again.\n")
    server = Server(("127.0.0.1" if options.laptop_only else "0.0.0.0", options.port), store)
    print("\n  In Shape Daily is running. Keep this window open.\n")
    print(f"  On this laptop:  http://localhost:{options.port}")
    if not options.laptop_only:
        print(f"  On your phone:   http://{home_address()}:{options.port}   (same Wi-Fi)")
        print(f"  Phone code:      {server.code.value}\n")
    if not options.no_browser:
        threading.Timer(0.8, webbrowser.open, [f"http://localhost:{options.port}"]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("  Stopped.")


if __name__ == "__main__":
    main()
