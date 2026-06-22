import { AGENT_URL } from "@/lib/agentClient";

export interface Memory {
  id: number;
  text: string;
}

export async function listMemories(): Promise<Memory[]> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/memory`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const d = await res.json();
    return Array.isArray(d.memories) ? d.memories : [];
  } catch {
    return [];
  }
}

export async function addMemory(text: string): Promise<Memory | null> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/memory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    const d = await res.json();
    return d.memory?.id ? { id: d.memory.id, text: d.memory.text } : null;
  } catch {
    return null;
  }
}

export async function deleteMemory(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/memory/${id}`, {
      method: "DELETE",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function clearMemories(): Promise<boolean> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/memory/clear`, {
      method: "POST",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
