# NYRA — launch posts (copy-paste ready)

Tone rules for every channel: **show, don't sell.** No marketing voice, no
emojis-as-bullets on HN, no "revolutionary." You're a builder sharing a real
thing. Lead with the artifact (the demo), be honest about limits, reply fast.

Swap `github.com/manas-vamsi/Nyra` if your repo URL differs.

---

## 1) Hacker News — "Show HN"

**Title** (HN truncates ~80 chars; no emoji, no hype):

```
Show HN: NYRA – a private voice assistant that runs offline and speaks MCP
```

**First comment** (post immediately as the author — this is where you talk):

```
I wanted a voice assistant that I actually own: no cloud, no subscription, and
no "your chats now train ads" surprise. So I built NYRA — it runs a local LLM
via Ollama, does fully-offline speech (faster-whisper + Piper), keeps memory in
local SQLite, and works with the internet unplugged.

The part I'm most happy with: every tool is a real MCP server. NYRA's own tools
(time, math, units, memory, weather, web search, files, calendar) are MCP
servers, and you can drop any third-party MCP server into one JSON file and its
tools show up automatically. Anything that writes/deletes/spends asks for
confirmation first.

Stack: Next.js front end, a small Starlette server, LangGraph ReAct over Ollama,
langchain-mcp-adapters. Everything degrades gracefully — server down, model
missing, offline, mic blocked — each piece falls back instead of breaking.

It's AGPL-3.0 and free. Honest limits: small local models (8B) are the weak
point for complex multi-step tool use, and I've only tested it well on Windows +
a mid GPU so far. Feedback very welcome, especially on reliability.

Demo (turn off Wi-Fi, it keeps working): <link>
Repo: https://github.com/manas-vamsi/Nyra
```

**Timing:** weekday, ~8–10am US Eastern. **After posting:** don't touch votes;
just answer every comment thoughtfully for the next few hours. Engagement in the
first 2 hours is everything.

---

## 2) r/LocalLLaMA — the bullseye community

**Title:**

```
I built a private, offline voice assistant (Ollama + faster-whisper + Piper) that speaks MCP — open source
```

**Body:**

```
Been lurking here a while; this community is the reason I went all-in on local.
Sharing what I built.

NYRA is a local-first voice assistant — think a personal JARVIS you actually own:

- Local LLM via Ollama (default llama3.1:8b, swap freely)
- Fully-offline voice: faster-whisper (STT) + Piper (TTS), browser voice as fallback
- Local memory/RAG in SQLite (nomic-embed-text)
- Agentic tools over MCP: time, math, units, weather, DuckDuckGo search, a
  sandboxed filesystem, and a local calendar — all no-API-key
- Add ANY MCP server via one config file and its tools appear automatically
- Confirm-before-action on anything that writes/deletes/spends
- Works with the internet unplugged (the whole point)

One-command setup (pulls the model, builds the env, installs the agent), and if
the server/model isn't there the UI falls back so nothing breaks.

It's AGPL-3.0, free. Honest about limits: 8B models are the bottleneck for
heavier multi-step tool use — curious what models you'd run it with.

Demo video (I unplug Wi-Fi mid-demo): <link>
Repo: https://github.com/manas-vamsi/Nyra

Happy to answer anything about the stack.
```

**Rules:** upload the video **natively** to Reddit (it deprioritizes outbound
links). Flair appropriately. Don't cross-post everywhere same-day — start here.

---

## 3) X / Twitter — thread (video on tweet 1)

```
1/ I built a voice assistant that runs entirely on my own machine.

No cloud. No subscription. No "your chats now train ads."

And to prove it — watch me turn off the Wi-Fi mid-demo. 👇 [attach 80s video]

2/ Meet NYRA. You name it (Riya, Jarvis, whatever), talk to it, and it never
phones home.

Local LLM (Ollama), fully-offline speech, memory that lives on your disk.

3/ It actually *does* things — and every tool call is visible:

• time / math / units (offline)
• weather + private web search (no keys)
• files + a local calendar
• anything risky asks you to confirm first

4/ The part I'm proud of: every tool is a real MCP server.

Drop any of the 10,000+ MCP servers into one config file → its tools just appear.
Capability is config, not code.

5/ Why? Because every cloud assistant is compromised on something — privacy,
price, "it can't do anything," or features yanked overnight.

Local fixes all four. You own the model and the version.

6/ It's open source (AGPL-3.0) and free.

Repo: https://github.com/manas-vamsi/Nyra

If you've ever wanted a JARVIS that's actually private, give it a spin — and tell
me where it breaks.
```

---

## 4) Product Hunt / Peerlist / Fazier (short blurbs)

**Tagline (≤60 chars):**
```
A private voice AI that runs on your machine, offline.
```

**Description:**
```
NYRA is a local-first personal voice assistant — a JARVIS you actually own. It
runs a local LLM via Ollama, does fully-offline speech, remembers you locally,
and takes real actions through MCP tools (files, calendar, web search, and more)
with confirm-before-action. No cloud, no subscription, no API keys. Open source.
```

**First comment / maker note:**
```
Built this because I wanted an assistant that couldn't spy on me, couldn't be
nerfed overnight, and could actually do things. Everything runs locally — you
can literally unplug the internet and keep going. Would love your feedback,
especially on which local models work best for tool use.
```

> Peerlist and Fazier currently over-perform Product Hunt for indie/dev tools —
> prioritize them. See `launch-plan.md` for sequencing.

---

## 5) YouTube (if you cut a longer video)

**Title:**
```
I built a private JARVIS that works with NO internet (local AI, open source)
```
**Description first lines:**
```
NYRA is a local-first voice assistant that runs entirely on your machine — local
LLM, offline speech, memory, and real tools over MCP. Here's how it works and how
to run it yourself. Repo + setup below.
```

---

## Reply playbook (have these ready)
- **"Why not just use Ollama + Open WebUI?"** → Those are great for chat. NYRA is
  voice-first + agentic + memory + a confirm gate, and it's a *product* you name
  and talk to, not a config surface.
- **"8B is dumb for agents."** → Agreed, it's the honest bottleneck; the
  architecture is model-agnostic — runs whatever you point Ollama at.
- **"How is this private, really?"** → 127.0.0.1 bind, no telemetry, calls your
  Ollama only; the demo proves it offline. Code's open — audit it.
- **"Windows only?"** → Tested best there so far; stack is cross-platform, help
  testing macOS/Linux is welcome.
- Always thank, never argue, convert criticism into a GitHub issue.
