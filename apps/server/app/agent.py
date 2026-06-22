"""Phase 2 brain: route user text through a local LLM (Ollama) as 'Riya'.

The LLM is swappable behind Ollama's OpenAI-compatible /v1 API. Phase 3 will add
MCP tool-calling here; for now this is reason-and-respond. On any failure we
return source='fallback' so the web app can use its canned replies instead.
"""

import httpx

from . import config

def build_system_prompt(name: str) -> str:
    return (
        f"You are {name}, NYRA's local-first voice assistant — the user's own "
        f"personal JARVIS. "
        "Your replies are spoken aloud, so answer in 1-3 short, natural sentences "
        "— no markdown, no bullet lists, no emojis, no stage directions. "
        "Be warm, capable, concise and action-oriented. "
        "When asked to do a real-world task (ordering, booking, paying, sending, "
        "deleting), briefly say what you'll do and ask for confirmation before "
        "anything that spends money or cannot be undone. "
        "Never claim an action is completed unless the user confirmed it. "
        f"If asked your name, you are {name}. "
        "If you are unsure, say so briefly rather than inventing details."
    )


async def ollama_alive() -> bool:
    try:
        async with httpx.AsyncClient(timeout=3) as client:
            r = await client.get(f"{config.OLLAMA_BASE_URL}/api/tags")
            return r.status_code == 200
    except Exception:
        return False


async def generate(
    message: str,
    history: list,
    agent_name: str = "Riya",
    memories: list | None = None,
) -> dict:
    name = (agent_name or "Riya").strip()[:24] or "Riya"
    system = build_system_prompt(name)
    if memories:
        system += (
            "\n\nThings you remember about the user (use only when relevant):\n"
            + "\n".join(f"- {m}" for m in memories)
        )
    messages = [{"role": "system", "content": system}]
    for m in history[-8:]:
        if not isinstance(m, dict):
            continue
        role = m.get("role")
        content = (m.get("content") or "").strip()
        if role in ("user", "assistant") and content:
            messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": message})

    try:
        async with httpx.AsyncClient(timeout=config.REQUEST_TIMEOUT) as client:
            r = await client.post(
                f"{config.OLLAMA_BASE_URL}/v1/chat/completions",
                json={
                    "model": config.OLLAMA_MODEL,
                    "messages": messages,
                    "temperature": 0.6,
                    "stream": False,
                },
            )
            r.raise_for_status()
            data = r.json()
            reply = (data["choices"][0]["message"]["content"] or "").strip()
            if not reply:
                return {"reply": "", "source": "fallback", "error": "empty completion"}
            return {"reply": reply, "source": "ollama", "model": config.OLLAMA_MODEL}
    except Exception as e:  # Ollama down, model missing, timeout, etc.
        return {"reply": "", "source": "fallback", "error": str(e)}
