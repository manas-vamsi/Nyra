import { AGENT_URL } from "@/lib/agentClient";

export interface FileEntry {
  name: string;
  path: string;
  type: "dir" | "file";
  size: number;
}

export async function listFiles(
  path = "",
): Promise<{ path: string; entries: FileEntry[] }> {
  try {
    const res = await fetch(
      `${AGENT_URL}/v1/files?path=${encodeURIComponent(path)}`,
      { signal: AbortSignal.timeout(4000) },
    );
    if (!res.ok) return { path, entries: [] };
    return await res.json();
  } catch {
    return { path, entries: [] };
  }
}

export async function readFile(
  path: string,
): Promise<{ content: string; truncated: boolean } | null> {
  try {
    const res = await fetch(
      `${AGENT_URL}/v1/files/read?path=${encodeURIComponent(path)}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function writeFile(path: string, content: string): Promise<boolean> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/files`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, content }),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteFile(path: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${AGENT_URL}/v1/files?path=${encodeURIComponent(path)}`,
      { method: "DELETE", signal: AbortSignal.timeout(4000) },
    );
    return res.ok;
  } catch {
    return false;
  }
}
