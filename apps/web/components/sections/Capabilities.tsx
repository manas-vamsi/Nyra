"use client";

import { CAPABILITIES } from "@/lib/constants";
import SectionHeading from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import TiltCard from "@/components/ui/TiltCard";
import { cn } from "@/lib/utils";

const SPANS = [
  "sm:col-span-2 lg:col-span-2",
  "",
  "",
  "",
  "",
  "sm:col-span-2 lg:col-span-3",
];

const TOOLS = ["Maps", "Search", "Browser", "Calendar", "Weather", "Email"];

function Equalizer() {
  return (
    <div className="mt-6 flex items-end gap-1.5" aria-hidden>
      {[14, 26, 40, 22, 34, 18, 44, 28, 16, 32, 20].map((h, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-gradient-to-t from-violet/30 to-cyan"
          style={{
            height: h,
            animation: `floaty ${1 + (i % 4) * 0.25}s ${i * 0.08}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

export default function Capabilities() {
  return (
    <section id="capabilities" data-snap className="wrap scroll-mt-24 py-28 sm:py-36">
      <SectionHeading
        eyebrow="Capabilities"
        title="Everything a voice agent should actually do."
        intro="Not a chatbot that talks back — an agent that listens, reasons and gets real things done, privately, on your own machine."
      />

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CAPABILITIES.map((cap, i) => {
          const Icon = cap.icon;
          const wideFirst = i === 0;
          const wideLast = i === CAPABILITIES.length - 1;
          return (
            <Reveal key={cap.title} delay={i * 0.05} className={cn(SPANS[i])}>
              <TiltCard className="h-full">
                <article className="group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-6 transition-colors duration-500 hover:border-white/20 hover:bg-white/[0.04]">
                <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet/15 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan transition-transform duration-500 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[0.65rem] uppercase tracking-widest text-ink-mute">
                    {cap.tag}
                  </span>
                </div>

                {wideFirst && <Equalizer />}

                <div className="mt-6">
                  <h3 className="display text-xl font-semibold tracking-tight text-ink">
                    {cap.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-dim">
                    {cap.copy}
                  </p>
                  {wideLast && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {TOOLS.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[0.7rem] text-ink-dim"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                </article>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
