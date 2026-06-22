"use client";

import { Check } from "lucide-react";
import { PRICING, SITE } from "@/lib/constants";
import SectionHeading from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import TiltCard from "@/components/ui/TiltCard";
import MagneticButton from "@/components/ui/MagneticButton";
import { cn } from "@/lib/utils";

const HREF: Record<string, string> = {
  "Star on GitHub": SITE.github,
  "Join the waitlist": `mailto:${SITE.email}?subject=NYRA%20early%20access`,
  "Talk to us": `mailto:${SITE.email}?subject=NYRA%20for%20teams`,
};

export default function Pricing() {
  return (
    <section id="pricing" data-snap className="wrap scroll-mt-24 py-28 sm:py-36">
      <SectionHeading
        align="center"
        eyebrow="Pricing"
        title="Free to run. Forever."
        intro="NYRA is open source and local-first, so the core costs nothing to run. Pick how much help you want getting started."
      />

      <div className="mt-16 grid gap-5 lg:grid-cols-3">
        {PRICING.map((tier, i) => (
          <Reveal key={tier.name} delay={i * 0.08}>
            <TiltCard className="h-full">
              <div
              className={cn(
                "relative flex h-full flex-col overflow-hidden rounded-3xl border p-7 transition-colors duration-500",
                tier.highlight
                  ? "border-violet/40 bg-white/[0.04]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20",
              )}
            >
              {tier.highlight && (
                <>
                  <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-violet/25 blur-3xl" />
                  <span className="absolute right-6 top-7 rounded-full bg-gradient-to-r from-violet to-iris px-3 py-1 text-[0.65rem] font-medium uppercase tracking-wider text-night">
                    Most popular
                  </span>
                </>
              )}

              <h3 className="display text-xl font-semibold text-ink">
                {tier.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="display text-5xl font-semibold tracking-tight text-ink">
                  {tier.price}
                </span>
                <span className="text-sm text-ink-mute">{tier.period}</span>
              </div>
              <p className="mt-3 text-sm text-ink-dim">{tier.blurb}</p>

              <ul className="mt-7 flex flex-1 flex-col gap-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-ink-dim">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan/15 text-cyan">
                      <Check className="h-3 w-3" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <MagneticButton
                  href={HREF[tier.cta] ?? "#"}
                  variant={tier.highlight ? "primary" : "outline"}
                  className="w-full justify-center"
                >
                  {tier.cta}
                </MagneticButton>
              </div>
            </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
