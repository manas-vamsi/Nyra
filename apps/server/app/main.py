from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response
from starlette.routing import Route

from . import agent, calendar_store, config, files_store, memory, react_agent, voice
from .security import SecurityMiddleware


async def health(request: Request) -> JSONResponse:
    return JSONResponse(
        {
            "status": "ok",
            "ollama": await agent.ollama_alive(),
            "model": config.OLLAMA_MODEL,
            "stt": voice.stt_available(),
            "tts": voice.tts_available(),
            "memory": True,
            "agent": react_agent.available(),
            "mcp": react_agent.mcp_available(),
        }
    )


async def chat(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "invalid json"}, status_code=400)

    message = (body.get("message") or "").strip()[:8000]
    history = body.get("history")
    agent_name = body.get("agent_name") or "Riya"
    if not message:
        return JSONResponse({"error": "empty message"}, status_code=400)
    if not isinstance(history, list):
        history = []

    mems = await memory.search(message)
    result = await agent.generate(
        message, history, agent_name, [m["text"] for m in mems]
    )
    result["used_memories"] = len(mems)
    return JSONResponse(result)


async def stt(request: Request):
    if not voice.stt_available():
        return JSONResponse({"error": "stt unavailable", "text": ""}, status_code=503)
    audio = await request.body()
    if not audio:
        return JSONResponse({"error": "empty audio", "text": ""}, status_code=400)
    try:
        text = voice.transcribe(audio)
    except Exception as e:
        return JSONResponse({"error": str(e), "text": ""}, status_code=500)
    return JSONResponse({"text": text})


async def tts(request: Request):
    if not voice.tts_available():
        return JSONResponse({"error": "tts unavailable"}, status_code=503)
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "invalid json"}, status_code=400)
    text = (body.get("text") or "").strip()
    if not text:
        return JSONResponse({"error": "empty text"}, status_code=400)
    try:
        audio = voice.synthesize(text)
    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)
    if not audio:
        return JSONResponse({"error": "synthesis failed"}, status_code=500)
    return Response(audio, media_type="audio/wav")


async def memory_collection(request: Request):
    if request.method == "GET":
        return JSONResponse({"memories": memory.list_all()})
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "invalid json"}, status_code=400)
    text = (body.get("text") or "").strip()[:500]
    if not text:
        return JSONResponse({"error": "empty text"}, status_code=400)
    return JSONResponse({"memory": await memory.add(text)})


async def memory_clear(request: Request):
    memory.clear()
    return JSONResponse({"ok": True})


async def memory_delete(request: Request):
    memory.delete(int(request.path_params["mem_id"]))
    return JSONResponse({"ok": True})


async def agent_endpoint(request: Request):
    """Phase 3: tool-using agent. Falls back to plain reasoning when unavailable."""
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "invalid json"}, status_code=400)
    message = (body.get("message") or "").strip()[:8000]
    if not message:
        return JSONResponse({"error": "empty message"}, status_code=400)
    history = body.get("history")
    if not isinstance(history, list):
        history = []
    agent_name = body.get("agent_name") or "Riya"
    confirm = bool(body.get("confirm"))

    if react_agent.available():
        res = await react_agent.run(message, history, agent_name, confirm)
        # Return the agent result when it produced a reply OR is asking the user
        # to confirm a sensitive action (reply may be empty but action is set).
        if res.get("source") == "agent" and (res.get("reply") or res.get("needs_confirm")):
            res.setdefault("tools_used", [])
            return JSONResponse(res)

    # fallback: plain reasoning + memory so it still responds
    mems = await memory.search(message)
    result = await agent.generate(
        message, history, agent_name, [m["text"] for m in mems]
    )
    result["used_memories"] = len(mems)
    return JSONResponse(result)


# --------------------------------------------------------------------------
# Calendar (local, offline) — backs the /demo Calendar panel
# --------------------------------------------------------------------------
async def calendar_collection(request: Request):
    if request.method == "GET":
        qp = request.query_params
        events = calendar_store.list_events(qp.get("from", ""), qp.get("to", ""))
        return JSONResponse({"events": events})
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "invalid json"}, status_code=400)
    title = (body.get("title") or "").strip()[:200]
    start = (body.get("start") or "").strip()[:40]
    if not title or not start:
        return JSONResponse({"error": "title and start required"}, status_code=400)
    try:
        ev = calendar_store.add_event(
            title, start, (body.get("end") or "")[:40], (body.get("notes") or "")[:500]
        )
    except ValueError as e:
        return JSONResponse({"error": str(e)}, status_code=400)
    return JSONResponse({"event": ev})


async def calendar_delete(request: Request):
    ok = calendar_store.delete_event(int(request.path_params["event_id"]))
    return JSONResponse({"ok": ok})


# --------------------------------------------------------------------------
# Files (sandboxed to the workspace) — backs the /demo Files panel
# --------------------------------------------------------------------------
async def files_endpoint(request: Request):
    try:
        if request.method == "GET":
            return JSONResponse(files_store.list_dir(request.query_params.get("path", "")))
        if request.method == "DELETE":
            return JSONResponse({"ok": files_store.delete_path(request.query_params.get("path", ""))})
        body = await request.json()  # POST = write
        return JSONResponse(files_store.write_file((body.get("path") or "")[:300], body.get("content") or ""))
    except ValueError as e:
        return JSONResponse({"error": str(e)}, status_code=400)
    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)


async def files_read(request: Request):
    try:
        return JSONResponse(files_store.read_file(request.query_params.get("path", "")))
    except ValueError as e:
        return JSONResponse({"error": str(e)}, status_code=400)


# --------------------------------------------------------------------------
# Web search — reuses the DuckDuckGo MCP server's searcher (no key)
# --------------------------------------------------------------------------
class _NullCtx:
    """No-op Context so we can call the MCP searcher outside an MCP session."""

    async def info(self, *a, **k):
        pass

    async def error(self, *a, **k):
        pass

    async def warning(self, *a, **k):
        pass

    async def debug(self, *a, **k):
        pass


async def web_search(request: Request):
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "invalid json"}, status_code=400)
    query = (body.get("query") or "").strip()[:300]
    if not query:
        return JSONResponse({"error": "empty query"}, status_code=400)
    try:
        from duckduckgo_mcp_server.server import searcher

        results = await searcher.search(query, _NullCtx(), max_results=6)
        out = [
            {"title": r.title, "url": r.link, "snippet": r.snippet} for r in results
        ]
        return JSONResponse({"results": out})
    except Exception as e:
        return JSONResponse({"results": [], "error": str(e)}, status_code=503)


routes = [
    Route("/health", health, methods=["GET"]),
    Route("/v1/chat", chat, methods=["POST"]),
    Route("/v1/agent", agent_endpoint, methods=["POST"]),
    Route("/v1/stt", stt, methods=["POST"]),
    Route("/v1/tts", tts, methods=["POST"]),
    Route("/v1/memory", memory_collection, methods=["GET", "POST"]),
    Route("/v1/memory/clear", memory_clear, methods=["POST"]),
    Route("/v1/memory/{mem_id:int}", memory_delete, methods=["DELETE"]),
    Route("/v1/calendar", calendar_collection, methods=["GET", "POST"]),
    Route("/v1/calendar/{event_id:int}", calendar_delete, methods=["DELETE"]),
    Route("/v1/files", files_endpoint, methods=["GET", "POST", "DELETE"]),
    Route("/v1/files/read", files_read, methods=["GET"]),
    Route("/v1/search", web_search, methods=["POST"]),
]

middleware = [
    Middleware(
        CORSMiddleware,
        allow_origins=config.ALLOWED_ORIGINS,
        allow_methods=["*"],
        allow_headers=["*"],
    ),
    Middleware(SecurityMiddleware),
]

app = Starlette(routes=routes, middleware=middleware)
