"use client";

import { useEffect, useRef } from "react";
import { audioBus } from "@/lib/audio";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * Pure-CSS voice orb — no WebGL. Reacts to agent state / mic level by writing a
 * single `--lvl` custom property once per frame (compositor-only → very smooth).
 */
export default function VoiceOrb({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useAppStore((s) => s.reduceMotion);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let cur = 0;
    const tick = () => {
      const st = useAppStore.getState().agentState;
      const now = performance.now();
      let target = 0.06; // idle breathing
      if (st === "listening") target = Math.min(1, audioBus.levels.level * 1.4);
      else if (st === "thinking") target = 0.2 + Math.sin(now / 280) * 0.08;
      else if (st === "speaking")
        target = 0.42 + Math.sin(now / 110) * 0.22 + Math.sin(now / 47) * 0.08;
      cur += (Math.max(0, target) - cur) * 0.14;
      ref.current?.style.setProperty("--lvl", cur.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  return (
    <div
      ref={ref}
      className={cn(
        "pointer-events-none relative grid place-items-center",
        className,
      )}
      aria-hidden
      style={{ ["--lvl" as string]: 0 } as React.CSSProperties}
    >
      {/* outer glow */}
      <div
        className="absolute aspect-square w-[82%] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(124,92,255,0.75), rgba(63,231,255,0.25) 45%, transparent 70%)",
          opacity: "calc(0.4 + var(--lvl) * 0.7)",
          transform: "scale(calc(1 + var(--lvl) * 0.28))",
        }}
      />

      {/* sphere */}
      <div
        className="relative aspect-square w-[60%] rounded-full"
        style={{ transform: "scale(calc(1 + var(--lvl) * 0.16))" }}
      >
        {/* rotating colour swirl */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, #6d5cff, #3fe7ff, #ff5da2, #8b7bff, #6d5cff)",
            animation: "orbspin 16s linear infinite",
            filter: "blur(7px)",
          }}
        />
        {/* spherical shading */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 33% 28%, rgba(255,255,255,0.92), rgba(255,255,255,0.12) 20%, transparent 44%), radial-gradient(circle at 72% 78%, rgba(5,6,10,0.55), transparent 55%)",
          }}
        />
        {/* rim */}
        <div
          className="absolute inset-0 rounded-full ring-1 ring-white/20"
          style={{ boxShadow: "inset 0 0 44px rgba(5,6,10,0.5)" }}
        />
      </div>

      {/* pulse rings */}
      <div
        className="absolute aspect-square w-[60%] rounded-full border border-violet/30"
        style={{ animation: "pulse-ring 3.2s ease-out infinite" }}
      />
      <div
        className="absolute aspect-square w-[60%] rounded-full border border-cyan/20"
        style={{ animation: "pulse-ring 3.2s ease-out 1.6s infinite" }}
      />
    </div>
  );
}
