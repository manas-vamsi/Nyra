"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { EASE } from "@/lib/motion";
import { useAppStore } from "@/lib/store";
import { SUGGESTIONS } from "@/lib/agent";
import { STATS } from "@/lib/constants";
import VoiceOrb from "@/components/webgl/VoiceOrb";
import MicButton from "@/components/voice/MicButton";
import { useVoiceAgent } from "@/components/voice/useVoiceAgent";
import MagneticButton from "@/components/ui/MagneticButton";
import { scrollTo } from "@/lib/hooks";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const lineUp = {
  hidden: { y: "115%" },
  show: { y: 0, transition: { duration: 1, ease: EASE } },
};
const fadeUp = {
  hidden: { y: 22, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.9, ease: EASE } },
};

export default function Hero() {
  const ready = useAppStore((s) => s.ready);
  const reduce = useAppStore((s) => s.reduceMotion);
  const agentState = useAppStore((s) => s.agentState);
  const interim = useAppStore((s) => s.interim);
  const messages = useAppStore((s) => s.messages);
  const agentName = useAppStore((s) => s.agentName || "Riya");
  const { startListening, stopListening, run, micDenied } = useVoiceAgent();

  const lastReply = [...messages].reverse().find((m) => m.role === "riya")?.text;
  const busy = agentState === "thinking" || agentState === "speaking";

  let caption = "Press the mic, or say it out loud.";
  if (agentState === "listening") caption = interim || "Listening…";
  else if (agentState === "thinking") caption = `${agentName} is working it out…`;
  else if (agentState === "speaking") caption = lastReply || "…";

  const state = reduce ? "show" : ready ? "show" : "hidden";

  return (
    <section data-snap className="wrap relative flex min-h-dvh items-center pb-20 pt-32 lg:pt-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(78%_62%_at_28%_42%,rgba(5,6,10,0.82),rgba(5,6,10,0.32)_50%,transparent_76%)]" />
      </div>
      <div className="relative z-10 grid w-full items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        {/* copy */}
        <motion.div variants={container} initial={reduce ? "show" : "hidden"} animate={state}>
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-dim">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan" />
              </span>
              {agentName} is online · local-first
            </span>
          </motion.div>

          <h1 className="t-hero display mt-6 font-semibold tracking-[-0.04em] text-ink">
            <span className="block overflow-hidden pb-1">
              <motion.span variants={lineUp} className="block">
                Say it
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span variants={lineUp} className="block">
                out loud.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span variants={lineUp} className="block text-gradient">
                {agentName} does the rest.
              </motion.span>
            </span>
          </h1>

          <motion.p variants={fadeUp} className="t-lead mt-6 max-w-xl text-ink-dim">
            A local-first voice agent that understands plain language and performs
            real tasks — found, booked, ordered, done. No cloud bills. Nothing
            leaves your machine.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticButton href="/demo" variant="primary">
              <span className="flex items-center gap-2">
                Talk to {agentName} <ArrowRight className="h-4 w-4" />
              </span>
            </MagneticButton>
            <MagneticButton href="#how" variant="outline">
              See how it works
            </MagneticButton>
          </motion.div>

          <motion.dl
            variants={fadeUp}
            className="mt-12 grid max-w-lg grid-cols-4 gap-4 border-t border-white/10 pt-6"
          >
            {STATS.map((s) => (
              <div key={s.l}>
                <dt className="display text-2xl font-semibold text-ink sm:text-3xl">
                  {s.v}
                </dt>
                <dd className="mt-1 text-[0.7rem] uppercase tracking-wider text-ink-mute">
                  {s.l}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* orb console */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={reduce || ready ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
          className="relative flex flex-col items-center"
        >
          <div className="relative aspect-square w-full max-w-[440px]">
            <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.35),transparent_65%)] blur-2xl" />
            <VoiceOrb className="absolute inset-0" />
          </div>

          <div className="relative z-10 -mt-8 w-full max-w-sm px-2">
            <div className="glass mx-auto min-h-[52px] rounded-2xl px-5 py-3 text-center">
              <p className="line-clamp-2 text-sm text-ink-dim">{caption}</p>
            </div>
          </div>

          <MicButton
            className="mt-5"
            compact
            micDenied={micDenied}
            onStart={startListening}
            onStop={() => stopListening()}
          />

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.slice(0, 2).map((s) => (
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
        </motion.div>
      </div>

      {/* scroll cue */}
      <button
        onClick={() => scrollTo("#capabilities")}
        aria-label="Scroll to capabilities"
        className="pointer-events-auto absolute inset-x-0 bottom-6 mx-auto flex w-fit flex-col items-center gap-2 text-ink-mute transition-colors hover:text-ink-dim"
      >
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em]">
          Scroll
        </span>
        <span className="h-10 w-px bg-gradient-to-b from-ink-mute to-transparent" />
      </button>
    </section>
  );
}
