"""Local calendar store — fully offline, no API keys.

Events live in SQLite (`data/calendar.db`), just like memory. This keeps the
calendar on-device and private; a CalDAV / Google MCP server can be added to
mcp.json later if cloud sync is ever wanted, without touching this code.
"""

import os
import sqlite3
from datetime import datetime, timedelta

_DB_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "data", "calendar.db"
)


def _conn() -> sqlite3.Connection:
    os.makedirs(os.path.dirname(_DB_PATH), exist_ok=True)
    c = sqlite3.connect(_DB_PATH)
    c.execute(
        "CREATE TABLE IF NOT EXISTS events ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, "
        "title TEXT NOT NULL, start TEXT NOT NULL, "
        "end TEXT, all_day INTEGER DEFAULT 0, notes TEXT, created REAL)"
    )
    return c


def parse_when(s: str) -> tuple[str, bool]:
    """Parse a date/time string → (ISO string, all_day). Accepts ISO 8601, a
    'YYYY-MM-DD HH:MM' form, or a date-only 'YYYY-MM-DD' (all-day). Raises
    ValueError on anything unrecognized so the caller can ask for clarification."""
    s = (s or "").strip()
    if not s:
        raise ValueError("empty date")
    norm = s.replace(" ", "T", 1) if " " in s and "T" not in s else s
    try:
        dt = datetime.fromisoformat(norm)
    except ValueError:
        # date-only?
        dt = datetime.strptime(s, "%Y-%m-%d")
        return dt.date().isoformat(), True
    all_day = len(s) <= 10  # no time component given
    return dt.isoformat(timespec="minutes"), all_day


def _fmt(row) -> str:
    eid, title, start, end, all_day, notes = row
    try:
        dt = datetime.fromisoformat(start)
        when = dt.strftime("%a %b %d") if all_day else dt.strftime("%a %b %d, %I:%M %p")
    except Exception:
        when = start
    extra = f" — {notes}" if notes else ""
    return f"#{eid}: {title} ({when}){extra}"


def add_event(title: str, start: str, end: str = "", notes: str = "") -> dict:
    title = (title or "").strip()
    if not title:
        raise ValueError("title required")
    start_iso, all_day = parse_when(start)
    end_iso = parse_when(end)[0] if (end or "").strip() else None
    c = _conn()
    try:
        cur = c.execute(
            "INSERT INTO events (title, start, end, all_day, notes, created) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (title, start_iso, end_iso, int(all_day), notes.strip(), datetime.now().timestamp()),
        )
        c.commit()
        return {"id": cur.lastrowid, "title": title, "start": start_iso, "all_day": all_day}
    finally:
        c.close()


def list_events(start_from: str = "", start_to: str = "", limit: int = 20) -> list:
    """Events sorted by start. Defaults to the upcoming 30 days from now."""
    if not start_from:
        start_from = datetime.now().isoformat(timespec="minutes")
    if not start_to:
        start_to = (datetime.now() + timedelta(days=30)).isoformat(timespec="minutes")
    c = _conn()
    try:
        rows = c.execute(
            "SELECT id, title, start, end, all_day, notes FROM events "
            "WHERE start >= ? AND start <= ? ORDER BY start ASC LIMIT ?",
            (start_from, start_to, int(limit)),
        ).fetchall()
        return [
            {
                "id": r[0], "title": r[1], "start": r[2], "end": r[3],
                "all_day": bool(r[4]), "notes": r[5], "display": _fmt(r),
            }
            for r in rows
        ]
    finally:
        c.close()


def delete_event(event_id: int) -> bool:
    c = _conn()
    try:
        cur = c.execute("DELETE FROM events WHERE id = ?", (int(event_id),))
        c.commit()
        return cur.rowcount > 0
    finally:
        c.close()
