"""Local memory / RAG (Phase: memory).

Stores user memories in SQLite, embeds them with a local Ollama embedding model,
and retrieves the most relevant ones per turn via pure-Python cosine similarity
(no extra deps). Fully local. Degrades gracefully: if embeddings are unavailable
(Ollama down / model not pulled), storage still works and retrieval returns [].
"""

import json
import math
import os
import sqlite3
import time

import httpx

from . import config

_DB_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "data", "memory.db"
)


def _conn() -> sqlite3.Connection:
    os.makedirs(os.path.dirname(_DB_PATH), exist_ok=True)
    c = sqlite3.connect(_DB_PATH)
    c.execute(
        "CREATE TABLE IF NOT EXISTS memories ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, "
        "text TEXT NOT NULL, embedding TEXT, created REAL)"
    )
    return c


async def embed(text: str):
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            r = await client.post(
                f"{config.OLLAMA_BASE_URL}/api/embeddings",
                json={"model": config.OLLAMA_EMBED_MODEL, "prompt": text},
            )
            r.raise_for_status()
            emb = r.json().get("embedding")
            if isinstance(emb, list) and emb:
                return emb
    except Exception:
        pass
    return None


async def add(text: str) -> dict:
    text = (text or "").strip()
    if not text:
        return {}
    emb = await embed(text)
    c = _conn()
    try:
        cur = c.execute(
            "INSERT INTO memories (text, embedding, created) VALUES (?, ?, ?)",
            (text, json.dumps(emb) if emb else None, time.time()),
        )
        c.commit()
        return {"id": cur.lastrowid, "text": text, "embedded": emb is not None}
    finally:
        c.close()


def list_all() -> list:
    c = _conn()
    try:
        rows = c.execute(
            "SELECT id, text FROM memories ORDER BY created DESC"
        ).fetchall()
        return [{"id": r[0], "text": r[1]} for r in rows]
    finally:
        c.close()


def delete(mem_id: int) -> None:
    c = _conn()
    try:
        c.execute("DELETE FROM memories WHERE id = ?", (mem_id,))
        c.commit()
    finally:
        c.close()


def clear() -> None:
    c = _conn()
    try:
        c.execute("DELETE FROM memories")
        c.commit()
    finally:
        c.close()


def _cosine(a: list, b: list) -> float:
    if len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


async def search(query: str, k: int = 4, threshold: float = 0.35) -> list:
    qv = await embed(query)
    if qv is None:
        return []
    c = _conn()
    try:
        rows = c.execute(
            "SELECT id, text, embedding FROM memories WHERE embedding IS NOT NULL"
        ).fetchall()
    finally:
        c.close()
    scored = []
    for r in rows:
        try:
            ev = json.loads(r[2])
        except Exception:
            continue
        score = _cosine(qv, ev)
        if score >= threshold:
            scored.append({"id": r[0], "text": r[1], "score": round(score, 3)})
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:k]
