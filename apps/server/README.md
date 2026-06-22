# NYRA — Agent server (Phase 2)

Local-first "brain" for Riya. Routes text through a local LLM via **Ollama's
OpenAI-compatible API** — no cloud, no API keys, no per-token bills.

## Quick start

**1. Install Ollama + pull a model**
- Download: https://ollama.com/download
- `ollama pull llama3.1` (or `qwen2.5`)
- Ollama serves at `http://localhost:11434`

**2. Python env + deps** (from `apps/server`)

PowerShell:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```
macOS / Linux:
```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

**3. (optional)** copy `.env.example` → `.env` and tweak the model / origins.

**4. Run**
```bash
python run.py            # or: uvicorn app.main:app --port 8787
```
Server: `http://localhost:8787` — `GET /health`, `POST /v1/chat`.

## Connect the web app
The site targets `http://localhost:8787` by default. Override with
`NEXT_PUBLIC_AGENT_URL` in `apps/web/.env.local`. If the server **or** Ollama is
down, the web app gracefully falls back to canned replies — nothing breaks.

## Endpoints
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | — | `{ status, ollama, model, stt, tts, memory, agent }` |
| POST | `/v1/chat` | `{ message, history, agent_name }` | `{ reply, source, used_memories }` |
| POST | `/v1/agent` | `{ message, history, agent_name, confirm }` | `{ reply, source }` |
| POST | `/v1/stt` | raw audio (webm/wav) | `{ text }` |
| POST | `/v1/tts` | `{ text }` | `audio/wav` bytes |
| GET / POST | `/v1/memory` | `{ text }` (POST) | memory list / created |
| DELETE | `/v1/memory/{id}` | — | `{ ok }` |

`source` is `"ollama"` when the local model answered, else `"fallback"`.

## Fully-offline voice (optional — Phase 2b)
Real local speech-to-text (**faster-whisper**, with Silero VAD) and text-to-speech
(**Piper**). When enabled, the web app uses these instead of the browser's Web
Speech API; if not installed, it falls back automatically.

```powershell
pip install -r requirements-voice.txt
```
- **STT** downloads its model on first use (`STT_MODEL`, e.g. `base.en`).
- **TTS** needs a Piper voice: download a `.onnx` + `.onnx.json`
  (https://huggingface.co/rhasspy/piper-voices) and set `PIPER_MODEL` to the
  `.onnx` path. Leave it empty to keep browser TTS.

`/health` reports `stt` / `tts` availability so the web app knows which to use.

## Local memory (RAG)
Riya remembers facts you teach her. Memories live in SQLite
(`apps/server/data/memory.db`), are embedded with a local Ollama model, and the
most relevant ones are injected into each reply. Turn on retrieval with:
```powershell
ollama pull nomic-embed-text
```
Manage memories on the `/demo` page (or via `/v1/memory`). Storage works without
embeddings; retrieval activates once the embed model is available.

## Data & security
NYRA is local-first by design — your data does not leave your machine.
- **Local only:** the server binds `127.0.0.1`; CORS is restricted to the web
  app's origins (`ALLOWED_ORIGINS`). It calls **your** Ollama, no external APIs.
- **Where data lives:** conversations are in-browser; memories are in SQLite at
  `apps/server/data/memory.db` (gitignored). No telemetry.
- **Wipe it:** "Clear all" on `/demo`, `POST /v1/memory/clear`, or delete
  `data/memory.db`.
- **Hardening:** per-IP rate limiting, request body-size cap, input length caps,
  and `nosniff` / `no-referrer` headers (see `app/security.py`, tunable via env).
- **Secrets:** any keys go in `.env` (gitignored) — never in code.

## One-command setup
```powershell
# from the repo root — pulls models, makes the venv, installs core + agent deps
npm run setup
# then:
npm run server   # http://localhost:8787
npm run dev      # http://localhost:3000  → open /demo, flip on "Agent mode"
```
(Equivalent: `cd apps/server; .\setup-offline.ps1`.)

## Agentic tools over MCP (Phase 3)
`/v1/agent` runs a LangGraph ReAct agent over your local model, and the agent is
an **MCP client**. NYRA's own tools are hosted in a real MCP server
(`mcp_servers/nyra_tools.py`, stdio transport) and loaded via
`langchain-mcp-adapters` — the *same* path used for any third-party MCP server.

**Add capabilities with config, not code.** List a server in `mcp.json` and its
tools appear in Agent mode automatically:
```jsonc
{
  "servers": {
    "nyra-tools": { "command": "python", "args": ["mcp_servers/nyra_tools.py"], "transport": "stdio" },
    "filesystem": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "C:/Users/Public"], "transport": "stdio" }
  },
  "sensitive_tools": ["write_file"]   // names that must be confirmed first
}
```
`command: python` is auto-mapped to the venv interpreter; relative `args`/`cwd`
resolve against `apps/server`. If the MCP libs or a server are unavailable, the
agent falls back to the same tools in-process, then to plain reasoning — so it
never hard-fails. The response includes `via_mcp` and `tools_used`.

The built-in toolset is small and **reliable on purpose** — five things that
always work beat fifty flaky ones. All are free, need no API key, most run fully
offline:

| Tool | Works offline | What it does |
|---|---|---|
| `get_time` | ✅ | current date/time, any IANA timezone |
| `calculate` | ✅ | safe arithmetic (no `eval`) |
| `convert_units` | ✅ | length / mass / temperature |
| `remember` | ✅ | save a fact to local memory |
| `recall` | ✅ | look up what it knows about you |
| `get_weather` | needs net | live weather via Open-Meteo (no key) |
| `search` / `fetch_content` | needs net | **web search** via a DuckDuckGo MCP server (no key) |
| `read_file`, `list_directory`, … | local | **filesystem** (read) via the Node filesystem MCP server |
| `write_file`, `edit_file`, `create_directory`, `move_file` | local | filesystem **writes** — **confirm-gated** |
| `add_event`, `list_events` | local | **calendar** (offline, no key) |
| `delete_event` | local | calendar **delete** — **confirm-gated** |
| `place_order` | — | **sensitive** — demonstrates confirm-before-action |

`search` / `fetch_content` come from `duckduckgo-mcp-server`; the filesystem
tools from `@modelcontextprotocol/server-filesystem` (needs **Node/npx**, which
you already have). Both are wired in `mcp.json` — proof that adding a real
capability is config, not code.

**Filesystem is sandboxed and write-gated.** The server is locked to
`${WORKSPACE}` (= `apps/server/workspace`, auto-created, gitignored), so tools
can't roam your disk. The four mutating tools are listed in `sensitive_tools`,
so a write triggers the confirm card before anything is changed; reads run
freely. (The server has no delete tool.)

**Confirm-before-action:** sensitive tools refuse to run without `confirm: true`.
The server returns `needs_confirm: true` + a structured `action`, the `/demo`
page shows a Confirm/Cancel card, and approving replays the turn with
`confirm: true`. The response also returns `tools_used` so the UI can show which
tools ran.

`place_order` stays in-process on purpose: the confirm gate shouldn't be handed
to a tool subprocess. External sensitive tools are gated via
`mcp.json -> sensitive_tools`.

`requirements-agent.txt` is installed by `setup-offline.ps1`, so **Agent mode
works out of the box**. If the agent or model is unavailable, `/v1/agent` falls
back to plain reasoning, so it always responds.

## Roadmap
- **More MCP servers** — drop maps / search / browser / calendar servers into
  `mcp.json` (no code changes needed).
- **Always-on wake word** — openWakeWord + Pipecat over WebRTC for hands-free,
  streaming "Hey {name}".
