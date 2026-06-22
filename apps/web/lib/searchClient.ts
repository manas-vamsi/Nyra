import { AGENT_URL } from "@/lib/agentClient";

export interface SearchHit {
  title: string;
  url: string;
  snippet: string;
}

export async function webSearch(
  query: string,
): Promise<{ results: SearchHit[]; error?: string }> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(15000),
    });
    const d = await res.json();
    return { results: Array.isArray(d.results) ? d.results : [], error: d.error };
  } catch {
    return { results: [], error: "Search is unavailable — is the server running?" };
  }
}
