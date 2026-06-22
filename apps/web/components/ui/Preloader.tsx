"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { EASE_INOUT } from "@/lib/motion";
import { useAppStore } from "@/lib/store";

export default function Preloader() {
  const setReady = useAppStore((s) => s.setReady);
  const reduce = useAppStore((s) => s.reduceMotion);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduce) {
      // No preloader animation under reduced motion — mark ready immediately.
      // (Render is gated on `reduce` below, so no count/done state needed here.)
      setReady(true);
      return;
    }
    let raf = 0;
    let v = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      v += dt * 0.06 * (0.6 + Math.random() * 0.8);
      if (v >= 100) {
        setCount(100);
        window.setTimeout(() => {
          setDone(true);
          setReady(true);
        }, 360);
        return;
      }
      setCount(Math.floor(v));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce, setReady]);

  return (
    <AnimatePresence>
      {!done && !reduce && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-night"
          initial={{ opacity: 1 }}
          exit={{ y: "-101%" }}
          transition={{ duration: 1, ease: EASE_INOUT }}
        >
          <div className="w-full max-w-md px-8">
            <div className="flex items-baseline justify-between font-mono text-[0.7rem] uppercase tracking-[0.32em] text-ink-mute">
              <span>NYRA</span>
              <span>initialising</span>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="display text-7xl tabular-nums text-ink sm:text-8xl">
                {count}
              </span>
              <span className="mb-2 font-mono text-sm text-ink-mute">%</span>
            </div>
            <div className="mt-5 h-px w-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-violet via-cyan to-magenta"
                style={{ width: `${count}%` }}
              />
            </div>
            <p className="mt-4 font-mono text-[0.7rem] tracking-wider text-ink-mute">
              waking the agent · loading neural field
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
