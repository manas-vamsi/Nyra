"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

/** Detects reduced-motion preference and low-power devices; writes to store. */
export default function Capabilities() {
  const setReduceMotion = useAppStore((s) => s.setReduceMotion);
  const setLowPower = useAppStore((s) => s.setLowPower);
  const setAgentName = useAppStore((s) => s.setAgentName);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => setReduceMotion(mq.matches);
    applyMotion();
    mq.addEventListener("change", applyMotion);

    // restore a previously chosen agent name
    try {
      const storedName = localStorage.getItem("nyra:agentName");
      if (storedName) setAgentName(storedName);
    } catch {}

    // Fast heuristic first, so we never block the first paint.
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (cores <= 4 || mem <= 4 || (coarse && window.innerWidth < 820)) {
      setLowPower(true);
    }

    // Refine asynchronously with detect-gpu when present.
    import("detect-gpu")
      .then(({ getGPUTier }) => getGPUTier())
      .then((t) => {
        if (t && (t.tier <= 1 || (t.isMobile && t.tier <= 2))) setLowPower(true);
      })
      .catch(() => {});

    return () => mq.removeEventListener("change", applyMotion);
  }, [setReduceMotion, setLowPower, setAgentName]);

  return null;
}
