"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wrench } from "lucide-react";
import { EASE } from "@/lib/motion";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const TOOL_LABELS: Record<string, string> = {
  get_time: "clock",
  calculate: "calculator",
  convert_units: "unit convert",
  remember: "saved to memory",
  recall: "recalled memory",
  get_weather: "weather",
  search: "web search",
  fetch_content: "web read",
  read_file: "read file",
  read_text_file: "read file",
  write_file: "write file",
  edit_file: "edit file",
  create_directory: "new folder",
  list_directory: "list files",
  move_file: "move file",
  add_event: "calendar add",
  list_events: "calendar",
  delete_event: "calendar delete",
  place_order: "order",
};

function Bubble({
  role,
  text,
  interim,
  tools,
}: {
  role: "user" | "riya";
  text: string;
  interim?: boolean;
  tools?: string[];
}) {
  const isRiya = role === "riya";
  const name = useAppStore((s) => s.agentName || "Riya");
  return (
    <div
      className={cn(
        "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:text-[0.95rem]",
        isRiya
          ? "rounded-tl-md border border-white/10 bg-white/[0.04] text-ink"
          : "rounded-tr-md bg-gradient-to-tr from-violet/90 to-iris/90 text-night",
        interim && "opacity-60",
      )}
    >
      {isRiya && (
        <span className="mb-1 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-gradient-to-tr from-violet via-cyan to-magenta" />
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-ink-mute">
            {name}
          </span>
        </span>
      )}
      {text}
      {isRiya && tools && tools.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-1.5">
          {tools.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-full border border-cyan/30 bg-cyan/10 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-cyan"
            >
              <Wrench className="h-2.5 w-2.5" />
              {TOOL_LABELS[t] || t}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.04] px-4 py-3.5">
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-ink-dim"
            style={{ animation: `floaty 1s ${i * 0.15}s ease-in-out infinite` }}
          />
        ))}
      </span>
    </div>
  );
}

export default function Transcript({ className }: { className?: string }) {
  const messages = useAppStore((s) => s.messages);
  const interim = useAppStore((s) => s.interim);
  const state = useAppStore((s) => s.agentState);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, interim, state]);

  const empty = messages.length === 0 && !interim;

  return (
    <div
      className={cn("flex flex-col gap-4 overflow-y-auto pr-1", className)}
      data-lenis-prevent
    >
      {empty && (
        <div className="flex h-full min-h-40 flex-col items-center justify-center text-center">
          <p className="max-w-xs text-sm text-ink-mute">
            Tap the mic and say something like{" "}
            <span className="text-ink-dim">“order my usual biryani”</span> — or
            pick a prompt below.
          </p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {messages.map((m) => (
          <motion.div
            key={m.id}
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className={cn(
              "flex",
              m.role === "user" ? "justify-end" : "justify-start",
            )}
          >
            <Bubble role={m.role} text={m.text} tools={m.tools} />
          </motion.div>
        ))}
      </AnimatePresence>

      {interim && state === "listening" && (
        <div className="flex justify-end">
          <Bubble role="user" text={interim} interim />
        </div>
      )}
      {state === "thinking" && (
        <div className="flex justify-start">
          <TypingBubble />
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
