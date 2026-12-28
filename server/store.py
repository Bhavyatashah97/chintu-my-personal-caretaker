"""Saves everything in one SQLite file on this computer."""
import hashlib
import json
import secrets
import sqlite3
import threading
import time
from pathlib import Path

MAX_RECORD = 200_000
FILE = "inshapedaily.db"
OLD_FILE = "sehatstack.db"  # the app's first name


class StoreInUse(Exception):
    """The old file cannot be moved because the app is still running from it."""


def _move_old_file(folder: Path) -> None:
    """Gives the file from before the new name its new name, with everything in it."""
    old, new = folder / OLD_FILE, folder / FILE
    if new.exists() or not old.exists():
        return
    try:
        db = sqlite3.connect(old, timeout=1)
        try:
            # Puts the newest entries, which SQLite keeps in a side file, into the main file first.
            mode = db.execute("PRAGMA journal_mode=DELETE").fetchone()[0]
        finally:
            db.close()
        if mode != "delete":
            raise StoreInUse
        old.rename(new)
    except (sqlite3.OperationalError, OSError) as error:
        raise StoreInUse from error


class Store:
    def __init__(self, folder: Path):
        folder.mkdir(parents=True, exist_ok=True)
        _move_old_file(folder)
        self.db = sqlite3.connect(folder / FILE, check_same_thread=False)
        self.lock = threading.Lock()
        with self.lock, self.db:
            self.db.execute("PRAGMA journal_mode=WAL")
            self.db.execute("CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, body TEXT NOT NULL, updated INTEGER NOT NULL, seq INTEGER NOT NULL)")
            self.db.execute("CREATE INDEX IF NOT EXISTS by_seq ON records (seq)")
            self.db.execute("CREATE TABLE IF NOT EXISTS phones (token TEXT PRIMARY KEY, added INTEGER NOT NULL)")
            self.db.execute("CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)")

    def sync(self, cursor: int, changes: list) -> dict:
        """Takes changes from one device and gives back what the others changed. The newest edit wins."""
        with self.lock, self.db:
            seq = self.db.execute("SELECT COALESCE(MAX(seq), 0) FROM records").fetchone()[0]
            if cursor > seq:  # the saved file was removed, so the device must send everything again
                return {"reset": True, "cursor": 0, "records": []}
            for record in changes:
                body = json.dumps(record, separators=(",", ":"), ensure_ascii=False)
                if len(body) > MAX_RECORD:
                    continue
                old = self.db.execute("SELECT updated FROM records WHERE id = ?", (record["id"],)).fetchone()
                if old and old[0] >= record["updated"]:
                    continue
                seq += 1
                self.db.execute("INSERT OR REPLACE INTO records VALUES (?, ?, ?, ?)", (record["id"], body, record["updated"], seq))
            rows = self.db.execute("SELECT body FROM records WHERE seq > ? ORDER BY seq", (cursor,)).fetchall()
        return {"cursor": seq, "records": [json.loads(row[0]) for row in rows]}

    def add_phone(self) -> str:
        token = secrets.token_urlsafe(32)
        with self.lock, self.db:
            self.db.execute("INSERT INTO phones VALUES (?, ?)", (_hash(token), int(time.time())))
        return token

    def knows_phone(self, token: str) -> bool:
        if not token:
            return False
        with self.lock:
            return self.db.execute("SELECT 1 FROM phones WHERE token = ?", (_hash(token),)).fetchone() is not None

    def phone_count(self) -> int:
        with self.lock:
            return self.db.execute("SELECT COUNT(*) FROM phones").fetchone()[0]

    def forget_phones(self) -> None:
        with self.lock, self.db:
            self.db.execute("DELETE FROM phones")

    def setting(self, name: str, default=None):
        with self.lock:
            row = self.db.execute("SELECT value FROM settings WHERE name = ?", (name,)).fetchone()
        return json.loads(row[0]) if row else default

    def save_setting(self, name: str, value) -> None:
        with self.lock, self.db:
            self.db.execute("INSERT OR REPLACE INTO settings VALUES (?, ?)", (name, json.dumps(value)))


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
