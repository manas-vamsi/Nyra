"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { scrollTo } from "@/lib/hooks";

const SPRING = { stiffness: 160, damping: 15, mass: 0.18 };

export function Magnetic({
  children,
  strength = 0.4,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING);
  const sy = useSpring(y, SPRING);
  const lowPower = useAppStore((s) => s.lowPower);
  const reduce = useAppStore((s) => s.reduceMotion);
  const enabled = !lowPower && !reduce;

  return (
    <motion.span
      ref={ref}
      style={{ x: sx, y: sy }}
      className={cn("inline-block", className)}
      onPointerMove={(e) => {
        if (!enabled || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

type Variant = "primary" | "outline" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-violet to-iris text-night shadow-[0_0_44px_-10px_rgba(124,92,255,0.85)] hover:shadow-[0_0_64px_-8px_rgba(124,92,255,1)]",
  outline:
    "border border-white/15 text-ink hover:border-white/35 hover:bg-white/[0.04]",
  ghost: "text-ink hover:bg-white/[0.05]",
};

interface BtnProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  ariaLabel?: string;
  strength?: number;
}

export default function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className,
  ariaLabel,
  strength = 0.35,
}: BtnProps) {
  const base = cn(
    "group relative inline-flex select-none items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium tracking-tight transition-[color,background-color,border-color,box-shadow] duration-300",
    VARIANTS[variant],
    className,
  );
  const content = (
    <span className="relative z-10 flex items-center gap-2">{children}</span>
  );

  let el: React.ReactNode;
  if (href?.startsWith("#")) {
    el = (
      <button
        type="button"
        aria-label={ariaLabel}
        className={base}
        onClick={() => scrollTo(href)}
      >
        {content}
      </button>
    );
  } else if (href?.startsWith("/")) {
    el = (
      <Link href={href} aria-label={ariaLabel} className={base}>
        {content}
      </Link>
    );
  } else if (href) {
    el = (
      <a
        href={href}
        aria-label={ariaLabel}
        target="_blank"
        rel="noreferrer"
        className={base}
      >
        {content}
      </a>
    );
  } else {
    el = (
      <button
        type="button"
        aria-label={ariaLabel}
        className={base}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return <Magnetic strength={strength}>{el}</Magnetic>;
}
