"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { EASE, EASE_INOUT } from "@/lib/motion";
import { ArrowUpRight, X } from "lucide-react";
import { NAV, SITE } from "@/lib/constants";
import { useAppStore } from "@/lib/store";
import { scrollTo } from "@/lib/hooks";

const LINKS = [{ label: "Home", href: "#top" }, ...NAV];

type Lenisish = { stop: () => void; start: () => void };

export default function Menu() {
  const menuOpen = useAppStore((s) => s.menuOpen);
  const setMenuOpen = useAppStore((s) => s.setMenuOpen);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const lenis = (window as unknown as { lenis?: Lenisish }).lenis;
    if (menuOpen) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [menuOpen, setMenuOpen]);

  const go = (href: string) => {
    setMenuOpen(false);
    if (href.startsWith("#")) {
      if (pathname === "/") {
        // let lenis resume + overlay start closing, then scroll
        window.setTimeout(() => scrollTo(href), 160);
      } else {
        router.push(href === "#top" ? "/" : `/${href}`, { scroll: false });
      }
    } else {
      router.push(href);
    }
  };

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          className="fixed inset-0 z-[60] overflow-hidden bg-night"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(100% 0 0 0)" }}
          transition={{ duration: 0.7, ease: EASE_INOUT }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(125%_85%_at_50%_-12%,#0c1030_0%,#05060a_70%)]" />
          <div
            className="blob left-1/2 top-0 h-[40vw] w-[40vw] -translate-x-1/2 opacity-30"
            style={{ background: "radial-gradient(circle,#6d5cff,transparent 70%)" }}
          />

          <div className="wrap relative flex h-full flex-col pb-12 pt-6">
            {/* top bar: brand + close */}
            <div className="flex items-center justify-between">
              <span className="display text-lg font-semibold tracking-tight text-ink">
                NYRA
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                data-cursor="hover"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-ink transition-colors hover:bg-white/[0.1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* links */}
            <nav className="flex flex-1 flex-col justify-center gap-1 sm:gap-2">
              {LINKS.map((item, i) => (
                <button
                  key={item.href}
                  onClick={() => go(item.href)}
                  className="w-fit text-left"
                  data-cursor="hover"
                >
                  <motion.span
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 24, opacity: 0 }}
                    transition={{ duration: 0.65, delay: 0.1 + i * 0.05, ease: EASE }}
                    className="group flex items-center gap-4"
                  >
                    <span className="font-mono text-xs text-ink-mute transition-colors duration-300 group-hover:text-cyan">
                      0{i + 1}
                    </span>
                    <span className="display inline-block origin-left text-5xl font-semibold tracking-tight text-ink transition-[transform,color] duration-300 ease-out will-change-transform group-hover:translate-x-6 group-hover:scale-[1.06] group-hover:text-gradient sm:text-7xl">
                      {item.label}
                    </span>
                    <ArrowUpRight className="h-8 w-8 shrink-0 -translate-x-4 text-cyan opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </motion.span>
                </button>
              ))}
            </nav>

            {/* footer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between"
            >
              <div>
                <p className="eyebrow mb-2">Get in touch</p>
                <a href={`mailto:${SITE.email}`} className="link text-lg text-ink">
                  {SITE.email}
                </a>
              </div>
              <div className="flex gap-6 font-mono text-xs uppercase tracking-widest text-ink-dim">
                <a href={SITE.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-ink">
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a href="#" className="flex items-center gap-1 hover:text-ink">
                  X <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a href="#" className="flex items-center gap-1 hover:text-ink">
                  Discord <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
