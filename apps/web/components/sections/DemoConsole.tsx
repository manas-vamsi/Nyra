"use client";

import { useEffect, useState } from "react";
import { Send, RotateCcw, Zap, ShieldCheck, Check, X } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { SUGGESTIONS } from "@/lib/agent";
import VoiceOrb from "@/components/webgl/VoiceOrb";
import MicButton from "@/components/voice/MicButton";
import Transcript from "@/components/voice/Transcript";
import ToolsSidebar from "@/components/voice/ToolsSidebar";
import { useVoiceAgent } from "@/components/voice/useVoiceAgent";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

// Prompts that exercise the reliable, no-key tools in agent mode.
const AGENT_SUGGESTIONS = [
  "What time is it in Tokyo?",
  "What's 18% of 2,450?",
  "Convert 5 miles to km",
  "Remember my coffee order is a flat white",
  "What's the weather in Hyderabad?",
];

const STATE_LABEL: Record<string, string> = {
  idle: "Idle",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};
const STATE_COLOR: Record<string, string> = {
  idle: "bg-ink-mute",
  listening: "bg-magenta",
  thinking: "bg-amber",
  speaking: "bg-cyan",
};

export default function DemoConsole() {
  const agentState = useAppStore((s) => s.agentState);
  const clearMessages = useAppStore((s) => s.clearMessages);
  const agentName = useAppStore((s) => s.agentName);
  const setAgentName = useAppStore((s) => s.setAgentName);
  const agentMode = useAppStore((s) => s.agentMode);
  const setAgentMode = useAppStore((s) => s.setAgentMode);
  const pendingAction = useAppStore((s) => s.pendingAction);
  const name = agentName || "Riya";
  const { startListening, stopListening, run, resolvePending, micDenied, connected, mcpReady } =
    useVoiceAgent();
  const [val, setVal] = useState("");
  const busy = agentState === "thinking" || agentState === "speaking";

  // Restore the agent-mode preference once on mount.
  useEffect(() => {
    try {
      if (localStorage.getItem("nyra:agentMode") === "1") setAgentMode(true);
    } catch {}
  }, [setAgentMode]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!val.trim() || busy) return;
    run(val);
    setVal("");
  };

  return (
    <section className="wrap min-h-dvh pb-24 pt-32">
      <Reveal>
        <p className="eyebrow mb-3">Live demo</p>
        <h1 className="t-h1 display font-semibold tracking-[-0.03em] text-ink">
          Talk to <span className="text-gradient">{name}</span>.
        </h1>
        <p className="t-lead mt-4 max-w-2xl text-ink-dim">
          Tap the mic and speak, or type a command. With your local agent running
          (Ollama), {name} replies with a real on-device model — otherwise it falls
          back to canned demo replies, so it always works.
        </p>
      </Reveal>

      {/* personalize: name your agent */}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <span className="eyebrow">Name your agent</span>
        <input
          value={agentName}
          onChange={(e) => setAgentName(e.target.value)}
          maxLength={24}
          aria-label="Agent name"
          placeholder="Riya"
          className="min-h-10 w-44 rounded-full border border-white/[0.12] bg-white/[0.04] px-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-violet/60"
        />
        <div className="flex flex-wrap gap-2">
          {["Riya", "Jarvis", "Nova", "Ava"].map((n) => (
            <button
              key={n}
              onClick={() => setAgentName(n)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition-colors",
                name === n
                  ? "border-violet/50 bg-violet/15 text-ink"
                  : "border-white/10 bg-white/[0.03] text-ink-dim hover:border-white/25 hover:text-ink",
              )}
            >
              {n}
            </button>
          ))}
        </div>

        {/* Agent mode: let the model use tools to actually do things */}
        <button
          onClick={() => setAgentMode(!agentMode)}
          role="switch"
          aria-checked={agentMode}
          aria-label="Agent mode — let the model use tools"
          className={cn(
            "ml-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors",
            agentMode
              ? "border-cyan/50 bg-cyan/15 text-ink"
              : "border-white/10 bg-white/[0.03] text-ink-dim hover:border-white/25 hover:text-ink",
          )}
        >
          <Zap
            className={cn("h-3.5 w-3.5", agentMode ? "text-cyan" : "text-ink-mute")}
          />
          Agent mode
          <span
            className={cn(
              "relative h-4 w-7 rounded-full transition-colors",
              agentMode ? "bg-cyan/70" : "bg-white/15",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-3 w-3 rounded-full bg-night transition-transform",
                agentMode ? "translate-x-3.5" : "translate-x-0.5",
              )}
            />
          </span>
        </button>
      </div>

      {agentMode && (
        <p className="mt-2 text-xs text-ink-mute">
          {name} can use tools — time, math, unit conversion, memory, and weather.
          Anything sensitive asks you to confirm first.
        </p>
      )}

      {pendingAction && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber/40 bg-amber/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber" />
            <div>
              <p className="text-sm font-medium text-ink">Confirm before {name} acts</p>
              <p className="text-sm text-ink-dim">{pendingAction.summary}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => resolvePending(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm text-ink-dim transition-colors hover:text-ink"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
            <button
              onClick={() => resolvePending(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-tr from-amber to-magenta px-4 py-2 text-sm font-medium text-night"
            >
              <Check className="h-4 w-4" /> Confirm
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* console */}
        <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
          <div className="flex w-full items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-ink-dim">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  STATE_COLOR[agentState],
                  agentState !== "idle" && "animate-pulse",
                )}
              />
              {STATE_LABEL[agentState]}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-ink-mute">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  connected ? "animate-pulse bg-cyan" : "bg-ink-mute",
                )}
              />
              {connected
                ? agentMode
                  ? mcpReady
                    ? "agent · MCP"
                    : "agent · tools on"
                  : "local agent · online"
                : "canned mode"}
            </span>
          </div>

          <div className="relative my-2 aspect-square w-full max-w-[360px]">
            <div className="absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.35),transparent_65%)] blur-2xl" />
            <VoiceOrb className="absolute inset-0" />
          </div>

          <MicButton
            micDenied={micDenied}
            onStart={startListening}
            onStop={() => stopListening()}
          />

          {micDenied && (
            <p className="mt-3 max-w-xs text-center text-xs text-amber">
              Microphone blocked — type a command or tap a prompt below instead.
            </p>
          )}

          <form onSubmit={submit} className="mt-7 flex w-full max-w-md gap-2">
            <input
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder="Type a command, e.g. find a pharmacy open now"
              aria-label="Type a command for Riya"
              className="min-h-11 flex-1 rounded-full border border-white/10 bg-white/[0.03] px-5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute focus:border-violet/50"
            />
            <button
              type="submit"
              disabled={!val.trim() || busy}
              aria-label="Send"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet to-iris text-night transition-opacity disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {(agentMode ? AGENT_SUGGESTIONS : SUGGESTIONS).map((s) => (
              <button
                key={s}
                disabled={busy}
                onClick={() => run(s)}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-ink-dim transition-colors hover:border-white/25 hover:text-ink disabled:opacity-40"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* transcript */}
        <div className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="display text-lg font-semibold text-ink">Conversation</h2>
            <button
              onClick={clearMessages}
              className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-ink-dim transition-colors hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
          <Transcript className="h-[44vh] lg:h-[58vh]" />
        </div>
      </div>

      <div className="mt-6">
        <ToolsSidebar agentName={name} />
      </div>
    </section>
  );
}
