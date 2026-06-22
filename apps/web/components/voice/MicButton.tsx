"use client";

import { Mic, MicOff } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function Dots() {
  return (
    <span className="inline-flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1 w-1 rounded-full bg-current"
          style={{ animation: `floaty 1s ${i * 0.15}s ease-in-out infinite` }}
        />
      ))}
    </span>
  );
}

export default function MicButton({
  onStart,
  onStop,
  micDenied,
  compact,
  className,
}: {
  onStart: () => void;
  onStop: () => void;
  micDenied?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const state = useAppStore((s) => s.agentState);
  const agentName = useAppStore((s) => s.agentName || "Riya");
  const listening = state === "listening";
  const busy = state === "thinking" || state === "speaking";
  const labels: Record<string, string> = {
    idle: "Tap to speak",
    listening: "Listening — tap to send",
    thinking: "Thinking",
    speaking: `${agentName} is speaking`,
  };

  const handle = () => {
    if (listening) onStop();
    else if (state === "idle") onStart();
  };

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <button
        onClick={handle}
        disabled={busy}
        aria-label={labels[state]}
        data-cursor="hover"
        className={cn(
          "relative flex items-center justify-center rounded-full transition-all duration-300 disabled:cursor-not-allowed",
          compact ? "h-16 w-16" : "h-20 w-20",
          listening
            ? "bg-gradient-to-tr from-violet to-magenta text-night"
            : "glass text-ink hover:bg-white/[0.08]",
          busy && "opacity-80",
        )}
      >
        {listening && (
          <>
            <span
              className="absolute inset-0 rounded-full border border-magenta/50"
              style={{ animation: "pulse-ring 1.6s ease-out infinite" }}
            />
            <span
              className="absolute inset-0 rounded-full border border-violet/50"
              style={{ animation: "pulse-ring 1.6s ease-out 0.8s infinite" }}
            />
          </>
        )}
        {micDenied ? (
          <MicOff className="h-6 w-6" />
        ) : (
          <Mic className={cn("h-6 w-6", listening && "animate-pulse")} />
        )}
      </button>

      <div className="flex h-5 items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-ink-dim">
        {busy ? (
          <>
            {labels[state]} <Dots />
          </>
        ) : (
          labels[state]
        )}
      </div>
    </div>
  );
}
