"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useAppStore } from "@/lib/store";
import { scrollTo } from "@/lib/hooks";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduceMotion = useAppStore((s) => s.reduceMotion);
  const ready = useAppStore((s) => s.ready);
  const pathname = usePathname();

  // After a cross-page jump to /#section, smooth-scroll to it once laid out.
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const hash = window.location.hash;
    const id = window.setTimeout(() => scrollTo(hash), 700);
    return () => window.clearTimeout(id);
  }, [pathname]);

  // Re-measure pinned/scroll triggers once the intro finishes and layout settles.
  useEffect(() => {
    if (!ready) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [ready]);

  useEffect(() => {
    if (reduceMotion) return; // honor reduced motion → native scroll

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    // settle layout-dependent triggers after first paint
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(id);
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete (window as unknown as { lenis?: Lenis }).lenis;
    };
  }, [reduceMotion]);

  return <>{children}</>;
}
