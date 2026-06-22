"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { EASE } from "@/lib/motion";
import { NAV } from "@/lib/constants";
import { useAppStore } from "@/lib/store";
import { scrollTo, useNavigateTo } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import MagneticButton from "./MagneticButton";

function Logo() {
  return (
    <Link
      href="/"
      onClick={(e) => {
        if (window.location.pathname === "/") {
          e.preventDefault();
          scrollTo("#top");
        }
      }}
      className="group flex items-center gap-2.5"
      aria-label="NYRA — home"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-violet via-cyan to-magenta blur-[6px] opacity-70 transition-opacity group-hover:opacity-100" />
        <span className="relative h-3 w-3 rounded-full bg-gradient-to-tr from-violet via-cyan to-magenta" />
      </span>
      <span className="display text-lg font-semibold tracking-tight text-ink">
        NYRA
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const toggleMenu = useAppStore((s) => s.toggleMenu);
  const menuOpen = useAppStore((s) => s.menuOpen);
  const navigateTo = useNavigateTo();
  const agentName = useAppStore((s) => s.agentName || "Riya");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -110 }}
      animate={{ y: 0 }}
      transition={{ duration: 1, delay: 0.15, ease: EASE }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div className="wrap">
        <div
          className={cn(
            "mt-3 flex items-center justify-between gap-4 rounded-full py-2.5 pl-5 pr-2.5 transition-all duration-500",
            scrolled
              ? "glass shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)]"
              : "border border-transparent",
          )}
        >
          <Logo />

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) =>
              item.href.startsWith("#") ? (
                <button
                  key={item.href}
                  onClick={() => navigateTo(item.href)}
                  className="link inline-block text-sm text-ink-dim transition-[transform,color] duration-300 ease-out hover:-translate-y-0.5 hover:text-ink"
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="link inline-block text-sm text-ink-dim transition-[transform,color] duration-300 ease-out hover:-translate-y-0.5 hover:text-ink"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <MagneticButton
                href="/demo"
                variant="primary"
                className="px-5 py-2.5 text-[0.82rem]"
              >
                Talk to {agentName}
              </MagneticButton>
            </div>
            <button
              onClick={toggleMenu}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] transition-colors hover:bg-white/[0.08]"
            >
              <span className="relative flex h-3.5 w-5 flex-col justify-between">
                <span
                  className={cn(
                    "h-[1.5px] w-full origin-center bg-ink transition-all duration-300",
                    menuOpen && "translate-y-[6px] rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "h-[1.5px] w-full bg-ink transition-all duration-300",
                    menuOpen && "opacity-0",
                  )}
                />
                <span
                  className={cn(
                    "h-[1.5px] w-full origin-center bg-ink transition-all duration-300",
                    menuOpen && "-translate-y-[6px] -rotate-45",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
