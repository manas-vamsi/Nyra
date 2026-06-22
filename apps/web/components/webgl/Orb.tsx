"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SIMPLEX_3D } from "./glsl";
import { audioBus } from "@/lib/audio";
import { useAppStore } from "@/lib/store";
import { damp } from "@/lib/utils";

const VERT = /* glsl */ `
uniform float uTime;
uniform float uLevel;
uniform float uBass;
uniform float uState;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;

${SIMPLEX_3D}

void main() {
  float t = uTime;
  float n = snoise(normal * 1.4 + t * 0.25);
  n += 0.5 * snoise(normal * 3.1 - t * 0.18);
  float amp = 0.12 + uLevel * 0.65 + uBass * 0.32 + uState * 0.08;
  vec3 displaced = position + normal * n * amp;

  vNoise = n;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uLevel;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;

void main() {
  float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.3);
  float g = 0.5 + 0.5 * sin(vNoise * 3.0 + uTime * 0.6);
  vec3 col = mix(uColorA, uColorB, g);
  col = mix(col, uColorC, smoothstep(0.35, 1.0, fres));
  col += fres * 1.45;          // bright rim → blooms
  col += uLevel * 0.6;         // pulse with voice
  gl_FragColor = vec4(col, 1.0);
}
`;

export default function Orb() {
  const lowPower = useAppStore((s) => s.lowPower);
  const reduceMotion = useAppStore((s) => s.reduceMotion);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const level = useRef(0);
  const bass = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uBass: { value: 0 },
      uState: { value: 0 },
      uColorA: { value: new THREE.Color("#6d5cff") },
      uColorB: { value: new THREE.Color("#3fe7ff") },
      uColorC: { value: new THREE.Color("#ff5da2") },
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 1 / 30);
    const agentState = useAppStore.getState().agentState;

    let targetL = 0.045 + Math.sin(t * 0.8) * 0.02; // idle breathing
    let targetB = 0;
    let stateAmp = 0;

    if (agentState === "listening") {
      targetL = audioBus.levels.level * 1.25;
      targetB = audioBus.levels.bass;
      stateAmp = 0.32;
    } else if (agentState === "thinking") {
      targetL = 0.13 + Math.sin(t * 3.0) * 0.06;
      stateAmp = 0.5;
    } else if (agentState === "speaking") {
      targetL = 0.28 + Math.sin(t * 9.0) * 0.16 + Math.sin(t * 15.0) * 0.06;
      targetB = 0.3 + Math.sin(t * 6.0) * 0.2;
      stateAmp = 0.6;
    }

    level.current = damp(level.current, Math.max(0, targetL), 9, dt);
    bass.current = damp(bass.current, Math.max(0, targetB), 7, dt);

    if (matRef.current) {
      const u = matRef.current.uniforms;
      u.uTime.value = reduceMotion ? 0 : t;
      u.uLevel.value = level.current;
      u.uBass.value = bass.current;
      u.uState.value = stateAmp;
    }
    if (meshRef.current && !reduceMotion) {
      meshRef.current.rotation.y = t * 0.25;
      meshRef.current.rotation.z = Math.sin(t * 0.2) * 0.12;
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.4, lowPower ? 16 : 32]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
      />
    </mesh>
  );
}
