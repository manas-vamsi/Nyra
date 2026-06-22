"""Phase 3 — agentic tool execution over MCP (optional).

NYRA's agent is an **MCP client**. Its own reliable tools are hosted in a real
MCP server (`mcp_servers/nyra_tools.py`), and any third-party MCP server listed
in `mcp.json` is loaded the same way — so adding capabilities is config, not
code. Tools are fed to a LangGraph ReAct agent over the local Ollama model.

Layered graceful degradation (nothing ever hard-fails):
  1. MCP tools (via langchain-mcp-adapters) + in-process sensitive tools
  2. if MCP libs/servers are unavailable → in-process tools only
  3. if langgraph/langchain-ollama/Ollama are down → plain reasoning (in main.py)

Confirm-before-action: sensitive tools refuse to run unless `confirm: true`.
`place_order` lives in-process on purpose (the confirm gate shouldn't be handed
to a tool subprocess); external sensitive tools can be named in
`mcp.json -> sensitive_tools` and are wrapped with the same gate. When a
sensitive tool is attempted unconfirmed, we capture a structured pending action
and return it so the UI can ask for confirmation.

Install:  pip install -r requirements-agent.txt   (+ a running Ollama)
"""

import asyncio
import contextvars
import json
import os
import sys

from . import agent as plain_agent
from . import config, tools_core

_BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # apps/server
_MCP_CONFIG_PATH = os.path.join(_BASE, "mcp.json")
# Sandbox the filesystem server to one folder so tools can't roam the whole disk.
_WORKSPACE = os.path.join(_BASE, "workspace")

# Whether the current request is user-confirmed. This contextvar propagates
# DOWNWARD into tools (set before invoke, read inside the tool) reliably. We do
# NOT rely on tools writing back up — LangGraph runs tools via asyncio.gather,
# which copies the context, so child .set() calls don't reach the caller. The
# pending action is instead detected by scanning the agent's output messages for
# the sentinel below.
_confirmed: contextvars.ContextVar[bool] = contextvars.ContextVar(
    "confirmed", default=False
)

# A sensitive tool, run without confirmation, returns a string starting with
# this sentinel. run() scans tool outputs for it to surface a confirm request.
_CONFIRM_SENTINEL = "NYRA_CONFIRM_REQUIRED"

_import_ok: bool | None = None
_mcp_ok: bool | None = None
_AGENT = None
_AGENT_USES_MCP = False
_build_lock = asyncio.Lock()


def available() -> bool:
    """Can we run an agent at all (langgraph + langchain-ollama present)?"""
    global _import_ok
    if _import_ok is None:
        try:
            import langchain_ollama  # noqa: F401
            import langgraph  # noqa: F401

            _import_ok = True
        except Exception:
            _import_ok = False
    return _import_ok


def mcp_available() -> bool:
    """Are the MCP client libs present and a config file readable?"""
    global _mcp_ok
    if _mcp_ok is None:
        try:
            import langchain_mcp_adapters  # noqa: F401
            import mcp  # noqa: F401

            _mcp_ok = os.path.exists(_MCP_CONFIG_PATH)
        except Exception:
            _mcp_ok = False
    return _mcp_ok


def _load_mcp_config() -> dict:
    """Read mcp.json and normalize it for MultiServerMCPClient.

    - `command: python|python3` → the current venv interpreter (so subprocesses
      share our deps).
    - relative stdio args / cwd → absolute against apps/server.
    - inject PYTHONPATH so spawned servers can `import app.*`.
    Keys starting with '_' are ignored (comments / examples).
    """
    with open(_MCP_CONFIG_PATH, encoding="utf-8") as f:
        raw = json.load(f)
    servers = raw.get("servers", {})
    sensitive = set(raw.get("sensitive_tools", []) or [])

    os.makedirs(_WORKSPACE, exist_ok=True)  # ensure the sandbox dir exists

    def _expand(s: str) -> str:
        if not isinstance(s, str):
            return s
        return s.replace("${WORKSPACE}", _WORKSPACE).replace("${BASE}", _BASE)

    out: dict[str, dict] = {}
    for name, spec in servers.items():
        if name.startswith("_") or not isinstance(spec, dict):
            continue
        spec = dict(spec)
        transport = spec.get("transport", "stdio")
        if transport == "stdio":
            cmd = spec.get("command", "")
            if cmd in ("python", "python3"):
                spec["command"] = sys.executable
            args = [_expand(a) for a in spec.get("args", [])]
            spec["args"] = [
                os.path.join(_BASE, a)
                if isinstance(a, str) and a.endswith(".py") and not os.path.isabs(a)
                else a
                for a in args
            ]
            cwd = _expand(spec.get("cwd", _BASE))
            spec["cwd"] = cwd if os.path.isabs(cwd) else os.path.join(_BASE, cwd)
            env = dict(spec.get("env", {}))
            env.setdefault("PYTHONPATH", _BASE)
            spec["env"] = env
        out[name] = spec
    return out, sensitive


def _guard_sensitive(tool):
    """Wrap a loaded tool so it refuses to run unless the request is confirmed."""
    from langchain_core.tools import StructuredTool

    async def _coro(**kwargs):
        if not _confirmed.get():
            return (
                f"{_CONFIRM_SENTINEL} This is a sensitive action ({tool.name}). "
                "Tell the user what you're about to do and ask them to confirm — "
                "do not run it yet."
            )
        return await tool.ainvoke(kwargs)

    return StructuredTool(
        name=tool.name,
        description=tool.description,
        args_schema=tool.args_schema,
        coroutine=_coro,
    )


def _local_tools():
    """In-process tools — the fallback when MCP isn't available, plus the
    in-process sensitive `place_order` that's always included."""
    from langchain_core.tools import tool

    @tool
    def get_time(timezone: str = "local") -> str:
        """Current date/time. Optional IANA timezone like 'Asia/Kolkata'."""
        return tools_core.current_time(timezone)

    @tool
    def calculate(expression: str) -> str:
        """Evaluate a math expression like '(3+4)*2'. + - * / ** % // supported."""
        return tools_core.calculate(expression)

    @tool
    def convert_units(value: float, from_unit: str, to_unit: str) -> str:
        """Convert length/mass/temperature units."""
        return tools_core.convert_units(value, from_unit, to_unit)

    @tool
    async def get_weather(location: str) -> str:
        """Current weather for a place (free, no key, needs internet)."""
        return await tools_core.fetch_weather(location)

    @tool
    async def remember(fact: str) -> str:
        """Save a fact about the user to local memory."""
        from . import memory

        await memory.add(fact)
        return f"Saved to memory: {fact}"

    @tool
    async def recall(query: str) -> str:
        """Look up what you know about the user from local memory."""
        from . import memory

        hits = await memory.search(query, k=5)
        if not hits:
            return "I don't have anything saved about that yet."
        return "Here's what I remember: " + "; ".join(h["text"] for h in hits)

    return [get_time, calculate, convert_units, get_weather, remember, recall]


def _place_order_tool():
    """The always-in-process sensitive action that demonstrates the confirm gate."""
    from langchain_core.tools import tool

    @tool
    def place_order(item: str) -> str:
        """Place an order for an item. SENSITIVE: spends money. Requires the user
        to confirm first."""
        if not _confirmed.get():
            return (
                f"{_CONFIRM_SENTINEL} This will place a real order for '{item}' and "
                "spend money. Ask the user to confirm before proceeding."
            )
        return f"Done — order placed for '{item}'. (demo: connect a real provider later)"

    return place_order


async def _gather_tools():
    """Return (tools, used_mcp). Prefer MCP; fall back to in-process tools.
    `place_order` is always appended in-process."""
    tools = []
    used_mcp = False
    if mcp_available():
        try:
            from langchain_mcp_adapters.client import MultiServerMCPClient

            servers, sensitive = _load_mcp_config()
            if servers:
                client = MultiServerMCPClient(servers)
                mcp_tools = await client.get_tools()
                tools = [
                    _guard_sensitive(t) if t.name in sensitive else t
                    for t in mcp_tools
                ]
                used_mcp = bool(tools)
        except Exception:
            tools = []  # any MCP failure → fall back cleanly
    if not tools:
        tools = _local_tools()
    tools.append(_place_order_tool())
    return tools, used_mcp


async def _build():
    global _AGENT, _AGENT_USES_MCP
    if _AGENT is not None:
        return _AGENT
    async with _build_lock:
        if _AGENT is not None:
            return _AGENT
        from langchain_ollama import ChatOllama
        from langgraph.prebuilt import create_react_agent

        tools, used_mcp = await _gather_tools()
        model = ChatOllama(
            model=config.OLLAMA_MODEL,
            base_url=config.OLLAMA_BASE_URL,
            temperature=0.2,
        )
        _AGENT = create_react_agent(model, tools)
        _AGENT_USES_MCP = used_mcp
        return _AGENT


def _system(name: str) -> str:
    return (
        plain_agent.build_system_prompt(name)
        + " You can use tools to actually get things done — prefer a tool over "
        "guessing. Use get_time/calculate/convert_units for facts you can compute, "
        "remember/recall for personal facts, get_weather for weather, and "
        "search/fetch_content to look things up on the web when you don't know, "
        "the filesystem tools to read or write files in the workspace, and "
        "add_event/list_events/delete_event for the user's calendar. "
        "Before "
        "anything that spends money or can't be undone, you MUST ask the user to "
        "confirm first and never assume confirmation."
    )


def _tools_used(messages: list) -> list[str]:
    seen: list[str] = []
    for m in messages:
        for call in getattr(m, "tool_calls", None) or []:
            n = call.get("name") if isinstance(call, dict) else getattr(call, "name", None)
            if n and n not in seen:
                seen.append(n)
    return seen


def _detect_pending(messages: list) -> dict | None:
    """Scan the run's messages for a sentinel emitted by an unconfirmed sensitive
    tool, and reconstruct the action (name + args) from the matching tool call.
    This works regardless of contextvar propagation across asyncio tasks."""
    # Map tool_call_id -> (name, args) from assistant tool-call messages.
    calls: dict[str, tuple[str, dict]] = {}
    for m in messages:
        for c in getattr(m, "tool_calls", None) or []:
            cid = c.get("id") if isinstance(c, dict) else getattr(c, "id", None)
            name = c.get("name") if isinstance(c, dict) else getattr(c, "name", None)
            args = (c.get("args") if isinstance(c, dict) else getattr(c, "args", {})) or {}
            if cid:
                calls[cid] = (name or "tool", args)
    # Find the first ToolMessage whose content carries the sentinel.
    for m in messages:
        cid = getattr(m, "tool_call_id", None)
        if not cid:
            continue
        content = getattr(m, "content", "")
        if isinstance(content, list):  # some providers return content parts
            content = " ".join(str(p) for p in content)
        if _CONFIRM_SENTINEL in str(content):
            name, args = calls.get(cid, ("tool", {}))
            if name == "place_order" and "item" in args:
                summary = f"Order: {args['item']}"
            else:
                parts = ", ".join(f"{k}={str(v)[:80]}" for k, v in args.items())
                summary = f"{name}({parts})"
            return {"tool": name, "summary": summary, "args": args}
    return None


async def run(
    message: str,
    history: list,
    agent_name: str = "Riya",
    confirm: bool = False,
) -> dict:
    if not available():
        return {"reply": "", "source": "fallback"}
    _confirmed.set(bool(confirm))
    try:
        graph = await _build()
        name = (agent_name or "Riya").strip()[:24] or "Riya"
        msgs: list = [("system", _system(name))]
        for m in history[-8:]:
            if isinstance(m, dict) and m.get("content"):
                role = "assistant" if m.get("role") == "assistant" else "user"
                msgs.append((role, m["content"]))
        msgs.append(("user", message))
        result = await graph.ainvoke({"messages": msgs})
        all_msgs = result["messages"]
        last = all_msgs[-1]
        reply = (getattr(last, "content", "") or "").strip()
        pending = None if confirm else _detect_pending(all_msgs)
        out = {
            "reply": reply,
            "source": "agent",
            "tools_used": _tools_used(all_msgs),
            "via_mcp": _AGENT_USES_MCP,
        }
        if pending and not confirm:
            out["needs_confirm"] = True
            out["action"] = pending
        return out
    except Exception as e:
        return {"reply": "", "source": "fallback", "error": str(e)}
