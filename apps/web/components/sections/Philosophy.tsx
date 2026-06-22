"use client";

import { Lock, DollarSign, GitBranch, Puzzle } from "lucide-react";
import { Reveal, Words } from "@/components/ui/Reveal";
import TiltCard from "@/components/ui/TiltCard";
import MagneticButton from "@/components/ui/MagneticButton";
import { SITE } from "@/lib/constants";

const PRINCIPLES = [
  {
    icon: Lock,
    title: "Private by default",
    copy: "Audio and reasoning stay on your device. Nothing is streamed to a server you don't control.",
  },
  {
    icon: DollarSign,
    title: "Zero running cost",
    copy: "Open models via Ollama mean no per-token bills. Run it as much as you like.",
  },
  {
    icon: GitBranch,
    title: "Open source",
    copy: "Every layer is inspectable and free for commercial use. No black boxes.",
  },
  {
    icon: Puzzle,
    title: "Yours to extend",
    copy: "Each tool is an MCP server. Swap, add, or mock anything without touching the core.",
  },
];

export default function Philosophy() {
  return (
    <section id="philosophy" data-snap className="wrap scroll-mt-24 py-28 sm:py-36">
      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <Reveal>
            <p className="eyebrow mb-4 flex items-center gap-2.5">
              <span className="inline-block h-px w-8 bg-gradient-to-r from-violet to-transparent" />
              Why NYRA
            </p>
          </Reveal>
          <h2 className="t-h1 display font-semibold tracking-[-0.03em] text-ink">
            <Words text="Built to run on your machine —" />{" "}
            <span className="text-gradient">
              <Words text="not on your data." delay={0.2} />
            </span>
          </h2>
          <Reveal delay={0.15}>
            <p className="t-lead mt-6 max-w-lg text-ink-dim">
              Most assistants ship your voice to the cloud and bill you for the
              privilege. NYRA flips that: a capable agent that listens, reasons
              and acts entirely on hardware you own — and that anyone can read,
              fork and improve.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton href="/demo" variant="primary">
                Talk to Riya
              </MagneticButton>
              <MagneticButton href={SITE.github} variant="outline">
                Read the source
              </MagneticButton>
            </div>
          </Reveal>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {PRINCIPLES.map((p, i) => {
            const Icon = p.icon;
            return (
              <Reveal key={p.title} delay={i * 0.07}>
                <TiltCard className="h-full">
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.02] p-6 transition-colors duration-500 hover:border-white/20">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="display mt-5 text-lg font-semibold text-ink">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-dim">
                    {p.copy}
                  </p>
                </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
