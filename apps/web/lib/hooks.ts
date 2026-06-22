"use client";

import { useCallback, useEffect, useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/** useLayoutEffect that no-ops on the server to avoid hydration warnings. */
export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Smoothly scroll to a selector/element using Lenis when available. */
export function scrollTo(target: string | HTMLElement, offset = 0) {
  const lenis = (window as unknown as { lenis?: { start?: () => void; scrollTo: (t: unknown, o?: object) => void } }).lenis;
  if (lenis) {
    lenis.start?.(); // ensure it's not paused (e.g. just-closed menu)
    lenis.scrollTo(target, { offset, duration: 1.4 });
  } else {
    const el =
      typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: "smooth" });
  }
}

/**
 * Navigate to a section anchor or a route, working from any page:
 * on home, smooth-scroll to the anchor; elsewhere, route to `/#anchor`.
 */
export function useNavigateTo() {
  const router = useRouter();
  const pathname = usePathname();
  return useCallback(
    (href: string) => {
      if (href.startsWith("#")) {
        if (pathname === "/") scrollTo(href);
        else router.push(href === "#top" ? "/" : `/${href}`, { scroll: false });
      } else {
        router.push(href);
      }
    },
    [pathname, router],
  );
}
