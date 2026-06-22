"use client";

import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useAppStore } from "@/lib/store";
import Orb from "./Orb";
import { ScrollRegress } from "./Perf";

export default function OrbCanvas({ active = true }: { active?: boolean }) {
  const lowPower = useAppStore((s) => s.lowPower);

  return (
    <Canvas
      // Full DPR (crisp) at rest; AdaptiveDpr drops it only while scrolling.
      dpr={lowPower ? [1, 1.5] : [1, 2]}
      performance={{ min: 0.5, max: 1, debounce: 140 }}
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
    >
      <Orb />
      <ScrollRegress />
      <AdaptiveDpr />
      {!lowPower && (
        <EffectComposer>
          <Bloom
            intensity={1.2}
            luminanceThreshold={0.2}
            luminanceSmoothing={0.4}
            mipmapBlur
            radius={0.75}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}
