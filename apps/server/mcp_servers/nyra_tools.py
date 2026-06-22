"""NYRA's built-in tools, exposed as a real MCP server (stdio transport).

This is the "migration" step: instead of defining tools inline in the agent, we
host them behind the Model Context Protocol — the same standard NYRA uses to talk
to any third-party MCP server. The agent loads these over stdio via
langchain-mcp-adapters (see app/react_agent.py and mcp.json).

Run standalone for a smoke test:  python mcp_servers/nyra_tools.py
(it will wait on stdin for an MCP client — Ctrl-C to exit).

Sensitive actions (money / irreversible) deliberately live in-process in the
agent, NOT here, so the confirm-before-action gate isn't delegated to a tool
subprocess.
"""

import os
import sys

# Make `app` importable no matter where this subprocess is launched from.
_BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # apps/server
if _BASE not in sys.path:
    sys.path.insert(0, _BASE)

from mcp.server.fastmcp import FastMCP  # noqa: E402

from app import tools_core  # noqa: E402

mcp = FastMCP("nyra-tools")


@mcp.tool()
def get_time(timezone: str = "local") -> str:
    """Get the current date and time. Optionally pass an IANA timezone like
    'Asia/Kolkata' or 'America/New_York'; omit for the machine's local time."""
    return tools_core.current_time(timezone)


@mcp.tool()
def calculate(expression: str) -> str:
    """Evaluate a math expression, e.g. '(3+4)*2' or '0.18*2450'. Supports
    + - * / ** % // and parentheses."""
    return tools_core.calculate(expression)


@mcp.tool()
def convert_units(value: float, from_unit: str, to_unit: str) -> str:
    """Convert between common length (mm,cm,m,km,in,ft,yd,mi), mass
    (mg,g,kg,oz,lb), or temperature (c,f,k) units."""
    return tools_core.convert_units(value, from_unit, to_unit)


@mcp.tool()
async def get_weather(location: str) -> str:
    """Get the current weather for a place. Free, no API key. Needs internet."""
    return await tools_core.fetch_weather(location)


@mcp.tool()
async def remember(fact: str) -> str:
    """Save a fact about the user to local memory so you recall it later."""
    from app import memory

    await memory.add(fact)
    return f"Saved to memory: {fact}"


@mcp.tool()
async def recall(query: str) -> str:
    """Look up what you know about the user from local memory."""
    from app import memory

    hits = await memory.search(query, k=5)
    if not hits:
        return "I don't have anything saved about that yet."
    return "Here's what I remember: " + "; ".join(h["text"] for h in hits)


if __name__ == "__main__":
    mcp.run(transport="stdio")
