"""NYRA's local calendar, exposed as an MCP server (stdio transport).

Fully offline, no API keys — events are stored on-device in SQLite. The
destructive `delete_event` is listed in mcp.json -> sensitive_tools, so it is
confirm-gated by the agent before it runs.
"""

import os
import sys

_BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # apps/server
if _BASE not in sys.path:
    sys.path.insert(0, _BASE)

from mcp.server.fastmcp import FastMCP  # noqa: E402

from app import calendar_store  # noqa: E402

mcp = FastMCP("nyra-calendar")


@mcp.tool()
def add_event(title: str, start: str, end: str = "", notes: str = "") -> str:
    """Add a calendar event. `start`/`end` accept ISO 8601 ('2026-06-25T14:00'),
    'YYYY-MM-DD HH:MM', or a date-only 'YYYY-MM-DD' for an all-day event."""
    try:
        ev = calendar_store.add_event(title, start, end, notes)
    except ValueError as e:
        return f"I couldn't add that event: {e}. Give me a title and a date/time."
    return f"Added '{ev['title']}' on {ev['start']} (event #{ev['id']})."


@mcp.tool()
def list_events(start_from: str = "", start_to: str = "") -> str:
    """List upcoming calendar events. Optionally bound by start_from / start_to
    (same date formats as add_event). Defaults to the next 30 days."""
    events = calendar_store.list_events(start_from, start_to)
    if not events:
        return "You have no events in that range."
    return "Upcoming events:\n" + "\n".join(e["display"] for e in events)


@mcp.tool()
def delete_event(event_id: int) -> str:
    """Delete a calendar event by its id. Destructive."""
    ok = calendar_store.delete_event(event_id)
    return f"Deleted event #{event_id}." if ok else f"No event #{event_id} found."


if __name__ == "__main__":
    mcp.run(transport="stdio")
