"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SIMPLEX_3D } from "./glsl";
import { audioBus } from "@/lib/audio";
import { useAppStore } from "@/lib/store";
import { damp } from "@/lib/utils";

/**
 * Analytic GPU particle field. Every particle's position is computed in the
 * vertex shader directly from its home + a flowing noise field — no FBO / readback
 * / per-frame compute pass. Dense, always-moving, and very cheap to render.
 */
const VERT = /* glsl */ `
uniform float uTime;
uniform float uAudio;
uniform float uSize;
uniform float uHeight;
uniform vec3 uMouse;
uniform float uMouseStrength;
attribute float aScale;
attribute float aSeed;
varying float vMix;
varying float vSeed;

${SIMPLEX_3D}

// cheap, organic 3-sample flow (not strict curl, but reads as swirling motion)
vec3 flow(vec3 p, float t) {
  float n1 = snoise(p * 0.42 + vec3(0.0, t * 0.16, 0.0));
  float n2 = snoise(p * 0.42 + vec3(5.2, 1.3, t * 0.12));
  float n3 = snoise(p * 0.36 + vec3(t * 0.10, 9.2, 2.7));
  return vec3(n1, n2, n3);
}

void main() {
  vec3 home = position;
  float t = uTime + aSeed * 2.0;

  float breathe = 1.0 + uAudio * 0.14 + sin(uTime * 0.5 + aSeed * 6.2831) * 0.02;
  vec3 fl = flow(home, t);
  float amp = 0.7 + uAudio * 1.2;
  vec3 pos = home * breathe + fl * amp;

  // pointer repulsion
  vec3 away = pos - uMouse;
  float d2 = dot(away, away);
  pos += normalize(away + 0.0001) * uMouseStrength * exp(-d2 * 0.09) * 1.8;

  vMix = clamp(length(fl) * 0.5 + uAudio * 0.4, 0.0, 1.0);
  vSeed = aSeed;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  float s = uSize * aScale * (1.0 + uAudio * 1.3);
  gl_PointSize = clamp(s * (uHeight / -mv.z), 0.0, 12.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;
uniform float uAudio;
varying float vMix;
varying float vSeed;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float alpha = smoothstep(0.5, 0.0, d);
  if (alpha < 0.02) discard;

  vec3 base = mix(uColorA, uColorB, smoothstep(0.0, 1.0, vSeed));
  vec3 col = mix(base, uColorC, clamp(vMix + uAudio * 0.4, 0.0, 1.0));
  col += (1.0 - d) * 0.3; // hot core

  gl_FragColor = vec4(col, alpha * uOpacity);
}
`;

function makeHome(count: number) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = 6.8 * Math.cbrt(0.3 + 0.7 * Math.random());
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.72; // gently flattened
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    scales[i] = 0.45 + Math.random() * 1.7;
    seeds[i] = Math.random();
  }
  return { positions, scales, seeds };
}

export default function ParticleField() {
  const { size } = useThree();
  const lowPower = useAppStore((s) => s.lowPower);
  const reduceMotion = useAppStore((s) => s.reduceMotion);

  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const mouse = useRef(new THREE.Vector3(999, 999, 999));
  const mouseActive = useRef(0);
  const audioRef = useRef(0);

  const geometry = useMemo(() => {
    const count = lowPower ? 28000 : 100000;
    const { positions, scales, seeds } = makeHome(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return g;
  }, [lowPower]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAudio: { value: 0 },
      uSize: { value: lowPower ? 26 : 18 },
      uHeight: { value: size.height },
      uMouse: { value: new THREE.Vector3(999, 999, 999) },
      uMouseStrength: { value: 0 },
      uOpacity: { value: 0.72 },
      uColorA: { value: new THREE.Color("#8b7bff") },
      uColorB: { value: new THREE.Color("#3fe7ff") },
      uColorC: { value: new THREE.Color("#ff5da2") },
    }),
    [lowPower, size.height],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      mouse.current.set(nx * 9.5, ny * 6, 0);
      mouseActive.current = 1;
    };
    const onLeave = () => (mouseActive.current = 0);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerout", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onLeave);
    };
  }, [reduceMotion]);

  useFrame((state, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 1 / 30);

    const ambient = 0.05 + Math.sin(t * 0.6) * 0.02;
    const target = Math.max(ambient, audioBus.levels.level * 1.15);
    audioRef.current = damp(audioRef.current, target, 6, dt);

    const u = mat.uniforms;
    u.uTime.value = reduceMotion ? 0 : t;
    u.uAudio.value = audioRef.current;
    u.uHeight.value = size.height;
    (u.uMouse.value as THREE.Vector3).copy(mouse.current);
    u.uMouseStrength.value = damp(
      u.uMouseStrength.value as number,
      mouseActive.current ? 1.1 : 0,
      5,
      dt,
    );

    const pts = pointsRef.current;
    if (pts && !reduceMotion) {
      pts.rotation.y = t * 0.035;
      pts.rotation.x = Math.sin(t * 0.13) * 0.06;
      state.camera.position.x = damp(state.camera.position.x, mouse.current.x * 0.14, 2, dt);
      state.camera.position.y = damp(state.camera.position.y, mouse.current.y * 0.12, 2, dt);
      state.camera.lookAt(0, 0, 0);
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
