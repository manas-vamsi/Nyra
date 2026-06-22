"use client";

import Link from "next/link";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { NAV, SITE, MARQUEE } from "@/lib/constants";
import { scrollTo, useNavigateTo } from "@/lib/hooks";
import { useAppStore } from "@/lib/store";
import { Reveal } from "./Reveal";
import MagneticButton from "./MagneticButton";

export default function Footer() {
  const navigateTo = useNavigateTo();
  const agentName = useAppStore((s) => s.agentName || "Riya");
  return (
    <footer className="relative z-10 mt-24 overflow-hidden border-t border-white/10 bg-night/40 backdrop-blur-sm">
      {/* marquee */}
      <div className="flex w-max animate-marquee border-b border-white/10 py-6">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={k === 1}>
            {MARQUEE.map((w) => (
              <span
                key={w}
                className="display text-2xl font-medium text-ink-dim/70"
              >
                {w}
                <span className="px-8 text-violet">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="wrap py-20">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <p className="eyebrow mb-5">Ready when you are</p>
            <h2 className="t-h2 display font-semibold tracking-tight text-ink">
              Say <span className="text-gradient">“Hey {agentName}”</span>
              <br />
              and watch it happen.
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton href="/demo" variant="primary">
                Try the live demo
              </MagneticButton>
              <MagneticButton href={SITE.github} variant="outline">
                <span className="flex items-center gap-2">
                  Star on GitHub <ArrowUpRight className="h-4 w-4" />
                </span>
              </MagneticButton>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="eyebrow mb-4">Explore</p>
              <ul className="flex flex-col gap-3">
                {NAV.map((item) => (
                  <li key={item.href}>
                    {item.href.startsWith("#") ? (
                      <button
                        onClick={() => navigateTo(item.href)}
                        className="link text-sm text-ink-dim hover:text-ink"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className="link text-sm text-ink-dim hover:text-ink"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-4">Connect</p>
              <ul className="flex flex-col gap-3 text-sm text-ink-dim">
                <li>
                  <a href={`mailto:${SITE.email}`} className="link hover:text-ink">
                    {SITE.email}
                  </a>
                </li>
                <li>
                  <a href={SITE.github} target="_blank" rel="noreferrer" className="link hover:text-ink">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="#" className="link hover:text-ink">X / Twitter</a>
                </li>
                <li>
                  <a href="#" className="link hover:text-ink">Discord</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-ink-mute">
            © {SITE.year} {SITE.name} · Local-first · Open source · Built for voice
          </p>
          <button
            onClick={() => scrollTo("#top")}
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-dim hover:text-ink"
          >
            Back to top
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15">
              <ArrowUp className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>

      {/* giant wordmark */}
      <div className="pointer-events-none select-none overflow-hidden">
        <p className="display -mb-[2.5vw] translate-y-[1vw] text-center text-[26vw] font-semibold leading-none tracking-tighter text-white/[0.035]">
          NYRA
        </p>
      </div>
    </footer>
  );
}
