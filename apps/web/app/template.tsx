"use client";

import { motion } from "motion/react";

/**
 * Per-route entrance. Opacity-only on purpose: a transform/will-change here
 * would create a containing block and break ScrollTrigger's fixed-position pins.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
