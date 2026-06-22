"use client";

import { useRef } from "react";
import { USE_CASES } from "@/lib/constants";
import { gsap } from "@/lib/gsap";
import { useIsomorphicLayoutEffect } from "@/lib/hooks";
import { useAppStore } from "@/lib/store";
import SectionHeading from "@/components/ui/SectionHeading";
import TiltCard from "@/components/ui/TiltCard";

function Card({ q, a, tag, i }: { q: string; a: string; tag: string; i: number }) {
  return (
    <TiltCard className="h-[400px] w-[300px] shrink-0 sm:h-[440px] sm:w-[380px]">
      <article className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] p-7 transition-colors duration-500 hover:border-white/20">
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[0.65rem] uppercase tracking-widest text-cyan">
          {tag}
        </span>
        <span className="font-mono text-xs text-ink-mute">0{i + 1}</span>
      </div>

      <div className="space-y-4">
        <p className="display text-2xl font-medium leading-snug text-ink">
          “{q}”
        </p>
        <div className="rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.03] p-4">
          <span className="mb-1.5 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gradient-to-tr from-violet via-cyan to-magenta" />
            <span className="font-mono text-[0.6rem] uppercase tracking-widest text-ink-mute">
              Riya
            </span>
          </span>
          <p className="text-sm leading-relaxed text-ink-dim">{a}</p>
        </div>
      </div>

      <div className="flex items-end gap-1" aria-hidden>
        {[10, 18, 28, 16, 24, 12, 30, 20, 14].map((h, k) => (
          <span
            key={k}
            className="w-1 rounded-full bg-gradient-to-t from-violet/30 to-cyan/70"
            style={{ height: h }}
          />
        ))}
      </div>
      </article>
    </TiltCard>
  );
}

export default function Showcase() {
  const reduce = useAppStore((s) => s.reduceMotion);
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reduce || !section.current || !track.current) return;
    const ctx = gsap.context(() => {
      const distance = () =>
        track.current!.scrollWidth - section.current!.clientWidth;
      gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => "+=" + distance(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    }, section);
    return () => ctx.revert();
  }, [reduce]);

  if (reduce) {
    return (
      <section id="showcase" data-snap className="scroll-mt-24 py-28">
        <div className="wrap">
          <SectionHeading
            eyebrow="Showcase"
            title="One sentence. A finished task."
            intro="A few of the things you can just ask for."
          />
        </div>
        <div className="mt-10 flex snap-x gap-6 overflow-x-auto px-5 pb-6 sm:px-8">
          {USE_CASES.map((u, i) => (
            <div key={u.q} className="snap-start">
              <Card {...u} i={i} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="showcase" ref={section} data-snap className="relative scroll-mt-24">
      <div className="flex h-dvh items-center overflow-hidden">
        <div
          ref={track}
          className="flex items-center gap-6 pl-[clamp(1.25rem,4vw,4.5rem)] pr-[20vw]"
        >
          <div className="w-[78vw] shrink-0 sm:w-[34vw]">
            <SectionHeading
              eyebrow="Showcase"
              title="One sentence. A finished task."
              intro="Scroll across a few of the things you can just ask for — out loud."
            />
          </div>
          {USE_CASES.map((u, i) => (
            <Card key={u.q} {...u} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
