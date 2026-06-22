"use client";

import { Reveal, Words } from "./Reveal";
import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        align === "center" && "mx-auto max-w-3xl text-center",
        className,
      )}
    >
      <Reveal>
        <p className="eyebrow mb-4 flex items-center gap-2.5">
          {align === "left" && (
            <span className="inline-block h-px w-8 bg-gradient-to-r from-violet to-transparent" />
          )}
          {eyebrow}
        </p>
      </Reveal>
      <h2 className="t-h2 display font-semibold tracking-tight text-ink">
        <Words text={title} />
      </h2>
      {intro && (
        <Reveal delay={0.08}>
          <p
            className={cn(
              "t-lead mt-5 max-w-xl text-ink-dim",
              align === "center" && "mx-auto",
            )}
          >
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  );
}
