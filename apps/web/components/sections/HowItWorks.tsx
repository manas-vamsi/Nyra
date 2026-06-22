"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { EASE } from "@/lib/motion";
import { STEPS } from "@/lib/constants";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsomorphicLayoutEffect } from "@/lib/hooks";
import { useAppStore } from "@/lib/store";
import SectionHeading from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

export default function HowItWorks() {
  const reduce = useAppStore((s) => s.reduceMotion);
  const ref = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useIsomorphicLayoutEffect(() => {
    if (reduce || !ref.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          // write the bar directly — no React re-render on scroll frames
          if (progressRef.current) {
            progressRef.current.style.width = `${Math.max(6, self.progress * 100)}%`;
          }
          const i = Math.min(
            STEPS.length - 1,
            Math.floor(self.progress * STEPS.length),
          );
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i); // only when the step actually changes (~5×)
          }
        },
      });
    }, ref);
    return () => ctx.revert();
  }, [reduce]);

  if (reduce) {
    return (
      <section id="how" data-snap className="wrap scroll-mt-24 py-28">
        <SectionHeading eyebrow="How it works" title="Wake. Understand. Reason. Act. Confirm." />
        <ol className="mt-12 space-y-8">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t border-white/10 pt-6">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-sm text-violet">{s.n}</span>
                <h3 className="display text-2xl font-semibold text-ink">{s.title}</h3>
              </div>
              <p className="mt-2 max-w-2xl text-ink-dim">{s.copy}</p>
              <p className="mt-2 font-mono text-xs text-ink-mute">{s.stack}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const step = STEPS[active];

  return (
    <div
      id="how"
      ref={ref}
      data-snap
      className="relative scroll-mt-24"
      style={{ height: `${STEPS.length * 55}vh` }}
    >
      <div className="sticky top-0 flex h-dvh items-center overflow-hidden">
        <div className="wrap w-full">
          <SectionHeading
            eyebrow="How it works"
            title="From a sentence to a finished task."
          />

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            {/* step rail */}
            <ol className="flex flex-col gap-3">
              {STEPS.map((s, i) => (
                <li
                  key={s.n}
                  className={cn(
                    "flex items-center gap-4 transition-all duration-500",
                    i === active ? "opacity-100" : "opacity-35",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-sm transition-colors",
                      i === active ? "text-cyan" : "text-ink-mute",
                    )}
                  >
                    {s.n}
                  </span>
                  <span
                    className={cn(
                      "h-px transition-all duration-500",
                      i === active
                        ? "w-12 bg-gradient-to-r from-cyan to-violet"
                        : "w-6 bg-white/20",
                    )}
                  />
                  <span
                    className={cn(
                      "display text-lg font-medium transition-colors",
                      i === active ? "text-ink" : "text-ink-dim",
                    )}
                  >
                    {s.title}
                  </span>
                </li>
              ))}
            </ol>

            {/* active step stage */}
            <div className="relative min-h-[260px]">
              <span className="display pointer-events-none absolute -top-20 right-0 text-[14rem] font-bold leading-none text-white/[0.03]">
                {step.n}
              </span>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.n}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <h3 className="t-h2 display font-semibold tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="t-lead mt-5 max-w-lg text-ink-dim">{step.copy}</p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 font-mono text-xs text-cyan">
                    {step.stack}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* progress bar */}
          <div className="mt-12 h-px w-full overflow-hidden bg-white/10">
            <div
              ref={progressRef}
              className="h-full bg-gradient-to-r from-violet via-cyan to-magenta"
              style={{ width: "6%" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
