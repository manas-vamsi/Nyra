"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

type Lenisish = { scrollTo: (t: number, o?: object) => void };

/**
 * Proximity section-snap. When scrolling settles within ~45% of the viewport of
 * a section top (elements marked [data-snap]), glide to it via Lenis. Gentle on
 * purpose: mid-pin scroll positions are far from any top, so pinned sections
 * (How-it-works / Showcase) still scrub normally. Desktop + motion only.
 */
export default function SnapScroll() {
  const reduce = useAppStore((s) => s.reduceMotion);
  const ready = useAppStore((s) => s.ready);

  useEffect(() => {
    if (reduce || !ready) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let snapping = false;
    let idle: number | undefined;

    const onScroll = () => {
      if (snapping) return;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const y = window.scrollY;
        const vh = window.innerHeight;
        const els = Array.from(
          document.querySelectorAll<HTMLElement>("[data-snap]"),
        );
        if (!els.length) return;

        let best = -1;
        let bestDist = Infinity;
        for (const el of els) {
          const top = el.getBoundingClientRect().top + y;
          const d = Math.abs(top - y);
          if (d < bestDist) {
            bestDist = d;
            best = top;
          }
        }

        if (best >= 0 && bestDist > 6 && bestDist < vh * 0.45) {
          snapping = true;
          const lenis = (window as unknown as { lenis?: Lenisish }).lenis;
          if (lenis) lenis.scrollTo(best, { duration: 0.8 });
          else window.scrollTo({ top: best, behavior: "smooth" });
          window.setTimeout(() => {
            snapping = false;
          }, 900);
        }
      }, 150);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, [reduce, ready]);

  return null;
}
