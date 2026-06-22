"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/**
 * Tell R3F to temporarily "regress" (drop DPR via <AdaptiveDpr/>) while the user
 * is actively scrolling, then snap back to full resolution when they stop.
 * Sharp at rest, smooth in motion — the way Lusion-style sites stay fluid.
 */
export function ScrollRegress() {
  const regress = useThree((s) => s.performance.regress);
  useEffect(() => {
    const onScroll = () => regress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [regress]);
  return null;
}
