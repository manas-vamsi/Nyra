<div align="center">

<img src="docs/assets/nyra-banner.svg" alt="NYRA — the personal AI that's actually yours" width="100%" />

<br/>

<a href="#-quick-start"><img src="https://img.shields.io/badge/license-AGPL--3.0-8b7bff?style=for-the-badge" alt="License AGPL-3.0"/></a>
<img src="https://img.shields.io/badge/local--first-100%25-3fe7ff?style=for-the-badge" alt="Local-first"/>
<img src="https://img.shields.io/badge/works-offline-ff5da2?style=for-the-badge" alt="Works offline"/>
<img src="https://img.shields.io/badge/no-API_keys-6d5cff?style=for-the-badge" alt="No API keys"/>
<img src="https://img.shields.io/badge/speaks-MCP-f0b429?style=for-the-badge" alt="Speaks MCP"/>

<br/>

**A private, local-first voice assistant — a personal JARVIS that runs on _your_ machine,**
**works offline, remembers you, and connects to your whole digital life through MCP.**

[**Quick start**](#-quick-start) · [Why NYRA](#-why-nyra) · [Features](#-what-it-can-do) · [Privacy](#-privacy-by-architecture) · [How it works](#-how-it-works) · [Launch kit](docs/launch)

</div>

<img src="docs/assets/divider.svg" width="100%" alt=""/>

<div align="center">

> ### 🔌 Pull the network cable. It keeps working.
> That's the whole pitch — and you can watch it happen.
> _Drop your 20-second demo GIF here (see [`docs/launch/demo-script.md`](docs/launch/demo-script.md))._

</div>

<img src="docs/assets/divider.svg" width="100%" alt=""/>

## ✦ Why NYRA

Every cloud assistant is compromised on at least one axis you care about:

| The problem | NYRA's answer |
|---|---|
| **Privacy** — assistants listen, log, and now feed your chats to ads | Runs on your machine. Nothing leaves the device. _Provable_, not promised. |
| **Subscriptions** — ~$66/mo across tools, silent model downgrades | Own it, don't rent it. No metered queries, no cloud bill. |
| **"It can't actually _do_ things"** — flashy talk, broken basics | A small set of tools that **actually work**, with confirm-before-action. |
| **Forced changes** — features removed, models nerfed overnight | You control the model and version. No remote lobotomy, ever. |
| **It forgets you** | Local memory you own, inspect, and wipe. |

You even **name it** — Riya, Jarvis, Nova, anything — and that identity reflects everywhere.

<img src="docs/assets/divider.svg" width="100%" alt=""/>

## ✦ What it can do

A deliberately small, **reliable** toolset (five things that always work beat fifty that don't) — all free, no keys, most fully offline:

<table>
<tr>
<td width="50%" valign="top">

**🧠 Talk naturally**
Voice in, voice out. Fully-offline speech (faster-whisper + Piper), browser voice as fallback.

**💾 Remember you**
Teach it facts; it recalls them only when relevant. Local SQLite.

**🕑 Get things done**
Time across timezones, math, unit conversion — instant, offline.

**🌤 Live info**
Weather (Open-Meteo) + private web search (DuckDuckGo) — no keys.

</td>
<td width="50%" valign="top">

**📁 Files**
Read, write, and edit files in a sandboxed workspace.

**📅 Calendar**
A local, offline calendar it can read and schedule.

**🔌 Speaks MCP**
Every tool is a real [MCP](https://modelcontextprotocol.io) server. Drop any of 10,000+ servers into one config file — _capability is config, not code._

**✅ Confirm-before-action**
Anything that writes, deletes, or spends asks you first.

</td>
</tr>
</table>

<img src="docs/assets/divider.svg" width="100%" alt=""/>

## ✦ Quick start

> **Prerequisites:** [Node.js](https://nodejs.org) 18+ and [Ollama](https://ollama.com/download).

```bash
# 1. one-command setup — pulls the model, builds the env, installs the agent
npm run setup

# 2. run the brain and the site
npm run server     # local agent  → http://localhost:8787
npm run dev        # the website  → http://localhost:3000
```

Open **http://localhost:3000/demo**, flip on **Agent mode**, and say hello. 🎙️

> No GPU? It still runs (slower) on CPU — or just use the site: without the server
> the demo falls back to canned replies, so **nothing ever breaks**.

Backend details, model tuning, and the MCP config → [`apps/server/README.md`](apps/server/README.md).

<img src="docs/assets/divider.svg" width="100%" alt=""/>

## ✦ How it works

```mermaid
flowchart LR
    A["🎙️ Web app<br/>Next.js · /demo"] -- "voice / text" --> B["🧠 Agent brain<br/>Starlette · LangGraph · Ollama"]
    B -- "reply + tool chips" --> A
    B == "MCP (stdio)" ==> C["🔌 MCP tool servers"]
    C -- "results" --> B
    C --- D["🕑 time · math · units"]
    C --- E["📁 files · 📅 calendar"]
    C --- F["🌤 weather · 🔎 web search · 💾 memory"]
    subgraph LOCAL ["🔒 everything runs on localhost — no cloud in the loop"]
    A
    B
    C
    end
```

- **`apps/web`** — marketing site + voice console (Next.js 16, React 19, Tailwind v4, GSAP, Lenis). Sharp at rest, smooth in motion.
- **`apps/server`** — the local agent: Ollama LLM, offline STT/TTS, SQLite memory/RAG, security middleware, a LangGraph ReAct agent that speaks MCP.
- **`apps/server/mcp_servers`** — NYRA's own tools, hosted as real MCP servers.

Graceful degradation is the rule: server down, model missing, offline, mic blocked — each part falls back instead of failing.

<img src="docs/assets/divider.svg" width="100%" alt=""/>

## ✦ Privacy by architecture

Not a privacy _policy_ — a privacy _architecture_:

- The server binds `127.0.0.1`; CORS is locked to the local web app.
- It calls **your** Ollama. No external APIs, no telemetry, no account.
- Conversations live in your browser; memory + calendar in local SQLite you can wipe anytime.
- The filesystem tool is sandboxed to one folder and can't roam your disk.
- **Prove it:** run it, unplug the network, and keep talking.

<details>
<summary><b>Roadmap</b></summary>

- ✅ Site + voice UI · local LLM (Ollama) · offline STT/TTS · memory/RAG · security
- ✅ Agentic tools over MCP · confirm-before-action · web search · files · calendar
- ⏳ More MCP servers (maps, email, git) — drop-in via `mcp.json`
- ⏳ Always-on wake word ("Hey {name}")

</details>

<img src="docs/assets/divider.svg" width="100%" alt=""/>

<div align="center">

### Want a JARVIS that's actually private?

**[⭐ Star the repo](https://github.com/manas-vamsi/Nyra)** · **[💜 Sponsor](https://github.com/sponsors/manas-vamsi)** · **[🚀 Launch kit](docs/launch)**

<sub>Built with care · [AGPL-3.0](LICENSE) — free and open. A permissive commercial license for closed/embedded use is available (open an issue).</sub>

</div>
