"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useAppStore } from "@/lib/store";
import ParticleField from "./ParticleField";
import { ScrollRegress } from "./Perf";

export default function SceneCanvas() {
  const lowPower = useAppStore((s) => s.lowPower);
  const [active, setActive] = useState(true);

  // Stop rendering once scrolled well past the hero — frees the GPU for the
  // content sections (the frozen, faded frame stays on screen).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setActive(window.scrollY < window.innerHeight * 1.5);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <Canvas
      gl={{
        antialias: false,
        alpha: true,
        stencil: false,
        depth: false,
        powerPreference: "high-performance",
      }}
      // Full DPR (crisp) at rest; AdaptiveDpr drops it only while scrolling.
      dpr={lowPower ? [1, 1.5] : [1, 2]}
      performance={{ min: 0.5, max: 1, debounce: 140 }}
      camera={{ position: [0, 0, 14], fov: 42 }}
      frameloop={active ? "always" : "never"}
    >
      <ParticleField />
      <ScrollRegress />
      <AdaptiveDpr />
      {!lowPower && (
        <EffectComposer>
          <Bloom
            intensity={0.95}
            luminanceThreshold={0}
            luminanceSmoothing={0.3}
            mipmapBlur
            radius={0.62}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}
