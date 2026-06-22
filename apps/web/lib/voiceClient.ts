import { AGENT_URL } from "@/lib/agentClient";

export interface VoiceCaps {
  ollama: boolean;
  stt: boolean;
  tts: boolean;
  mcp: boolean;
}

/** Server capabilities (which local models are ready). */
export async function getHealth(): Promise<VoiceCaps | null> {
  try {
    const res = await fetch(`${AGENT_URL}/health`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const d = await res.json();
    return { ollama: !!d.ollama, stt: !!d.stt, tts: !!d.tts, mcp: !!d.mcp };
  } catch {
    return null;
  }
}

/** Local speech-to-text (faster-whisper). Throws on failure → caller falls back. */
export async function transcribeAudio(blob: Blob): Promise<string> {
  const res = await fetch(`${AGENT_URL}/v1/stt`, {
    method: "POST",
    headers: { "Content-Type": blob.type || "application/octet-stream" },
    body: blob,
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`stt ${res.status}`);
  const d = await res.json();
  return (d.text || "").trim();
}

/** Local text-to-speech (Piper). Returns wav audio. Throws on failure. */
export async function ttsAudio(text: string): Promise<Blob> {
  const res = await fetch(`${AGENT_URL}/v1/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`tts ${res.status}`);
  return res.blob();
}
