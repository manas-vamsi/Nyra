"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";

/**
 * Pure-CSS ambient background — no WebGL. Drifting aurora + starfield, plus a
 * cursor-reactive grid + spotlight (the grid lights up and a soft glow follows
 * the pointer). All compositor-only / CSS-var writes → perfectly smooth.
 */
export default function Background() {
  const reduce = useAppStore((s) => s.reduceMotion);
  const rootRef = useRef<HTMLDivElement>(null);

  // cursor → CSS vars (--mx / --my), rAF-throttled
  useEffect(() => {
    if (reduce) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.4;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden [--mx:50vw] [--my:40vh]"
      aria-hidden
    >
      {/* base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(125%_85%_at_50%_-12%,#0c1030_0%,#070812_45%,#05060a_72%)]" />

      {/* drifting aurora */}
      <div
        className="absolute left-[6%] top-[2%] h-[48vw] w-[48vw] rounded-full opacity-45 blur-[90px]"
        style={{
          background: "radial-gradient(circle,#6d5cff,transparent 65%)",
          animation: "drift1 30s ease-in-out infinite",
        }}
      />
      <div
        className="absolute right-[2%] top-[20%] h-[42vw] w-[42vw] rounded-full opacity-35 blur-[90px]"
        style={{
          background: "radial-gradient(circle,#3fe7ff,transparent 65%)",
          animation: "drift2 38s ease-in-out infinite",
        }}
      />
      <div
        className="absolute bottom-[0%] left-[28%] h-[40vw] w-[40vw] rounded-full opacity-30 blur-[90px]"
        style={{
          background: "radial-gradient(circle,#ff5da2,transparent 65%)",
          animation: "drift3 34s ease-in-out infinite",
        }}
      />

      {/* soft coloured spotlight that follows the cursor */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(480px circle at var(--mx) var(--my), rgba(124,92,255,0.14), rgba(63,231,255,0.07) 38%, transparent 70%)",
        }}
      />

      {/* faint starfield */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.5), transparent), radial-gradient(1px 1px at 70% 60%, rgba(255,255,255,0.35), transparent), radial-gradient(1px 1px at 40% 80%, rgba(255,255,255,0.3), transparent), radial-gradient(1px 1px at 85% 22%, rgba(255,255,255,0.35), transparent), radial-gradient(1px 1px at 55% 15%, rgba(255,255,255,0.25), transparent)",
          backgroundRepeat: "repeat",
          backgroundSize: "340px 340px",
        }}
      />

      {/* edge vignette + bottom scrim for readability */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_40%,transparent_46%,rgba(5,6,10,0.64))]" />
      <div className="absolute inset-x-0 bottom-0 h-[42vh] bg-gradient-to-b from-transparent to-night/80" />
    </div>
  );
}
