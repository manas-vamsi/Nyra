import { respond } from "@/lib/agent";
import { useAppStore } from "@/lib/store";

export const AGENT_URL =
  process.env.NEXT_PUBLIC_AGENT_URL?.replace(/\/$/, "") ||
  "http://localhost:8787";

export interface AgentTurn {
  role: "user" | "assistant";
  content: string;
}

export type AgentSource = "ollama" | "fallback" | "offline";

/**
 * Ask the local agent server. If the server replied with a real model answer we
 * use it; otherwise (server reachable but no model, or server down) we fall back
 * to the canned replies so the demo always works.
 */
export async function askAgent(
  message: string,
  history: AgentTurn[] = [],
): Promise<{ reply: string; source: AgentSource }> {
  const name = useAppStore.getState().agentName || "Riya";
  try {
    const res = await fetch(`${AGENT_URL}/v1/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, agent_name: name }),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    if (data?.source === "ollama" && data?.reply) {
      return { reply: data.reply as string, source: "ollama" };
    }
    return { reply: respond(message, name), source: "fallback" };
  } catch {
    return { reply: respond(message, name), source: "offline" };
  }
}

export interface AgentToolResult {
  reply: string;
  source: AgentSource | "agent";
  toolsUsed: string[];
  needsConfirm: boolean;
  action?: { tool: string; summary: string };
}

/**
 * Agent (tool-using) mode → POST /v1/agent. The local model may call tools to
 * actually do things. If a sensitive action needs confirmation, `needsConfirm`
 * is true and `action` describes it. Falls back to a canned reply when the
 * server/model is unavailable, so the UI never dead-ends.
 */
export async function askAgentTool(
  message: string,
  history: AgentTurn[] = [],
  confirm = false,
): Promise<AgentToolResult> {
  const name = useAppStore.getState().agentName || "Riya";
  try {
    const res = await fetch(`${AGENT_URL}/v1/agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, agent_name: name, confirm }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    const source = (data?.source as AgentToolResult["source"]) || "fallback";
    const needsConfirm = Boolean(data?.needs_confirm);
    if (source === "agent" && (data?.reply || needsConfirm)) {
      return {
        reply: (data.reply as string) || "",
        source: "agent",
        toolsUsed: Array.isArray(data?.tools_used) ? data.tools_used : [],
        needsConfirm,
        action: data?.action,
      };
    }
    // server reachable but agent unavailable → plain reply it returned, or canned
    return {
      reply: (data?.reply as string) || respond(message, name),
      source: data?.reply ? "ollama" : "fallback",
      toolsUsed: [],
      needsConfirm: false,
    };
  } catch {
    return {
      reply: respond(message, name),
      source: "offline",
      toolsUsed: [],
      needsConfirm: false,
    };
  }
}

/** Is the local agent server reachable AND has Ollama ready? */
export async function checkAgent(): Promise<boolean> {
  try {
    const res = await fetch(`${AGENT_URL}/health`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.ollama);
  } catch {
    return false;
  }
}
