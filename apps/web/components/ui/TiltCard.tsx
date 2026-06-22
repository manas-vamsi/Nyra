"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * 3D pointer-follow tilt + hover lift. Falls back to a plain lift on low-power
 * devices and to nothing when reduced motion is requested.
 */
export default function TiltCard({
  children,
  className,
  max = 8,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const reduce = useAppStore((s) => s.reduceMotion);
  const low = useAppStore((s) => s.lowPower);
  const tilt = !reduce && !low;

  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 150, damping: 15, mass: 0.3 });
  const sry = useSpring(ry, { stiffness: 150, damping: 15, mass: 0.3 });

  const onMove = (e: React.PointerEvent) => {
    if (!tilt || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * max);
    rx.set(-py * max);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={tilt ? onMove : undefined}
      onPointerLeave={tilt ? reset : undefined}
      style={
        tilt
          ? { rotateX: srx, rotateY: sry, transformPerspective: 1000 }
          : undefined
      }
      whileHover={reduce ? undefined : { y: -6, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 250, damping: 20 }}
      className={cn(
        "will-change-transform [transform-style:preserve-3d]",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
