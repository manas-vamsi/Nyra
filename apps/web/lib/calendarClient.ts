import { AGENT_URL } from "@/lib/agentClient";

export interface CalEvent {
  id: number;
  title: string;
  start: string;
  end?: string | null;
  all_day: boolean;
  notes?: string | null;
  display: string;
}

export async function listEvents(): Promise<CalEvent[]> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/calendar`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const d = await res.json();
    return Array.isArray(d.events) ? d.events : [];
  } catch {
    return [];
  }
}

export async function addEvent(
  title: string,
  start: string,
  notes = "",
): Promise<boolean> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/calendar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, start, notes }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteEvent(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${AGENT_URL}/v1/calendar/${id}`, {
      method: "DELETE",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
