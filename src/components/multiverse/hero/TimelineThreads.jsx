"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { THREAD_DEFS } from "./earthConfigs";

const THREAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const THREAD_FRAG = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform float uReveal;
  uniform float uSpeed;
  uniform float uPhase;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec2 vUv;

  void main() {
    if (uReveal <= 0.01) discard;
    float head = smoothstep(0.0, uReveal, vUv.x);
    float drawMask = 1.0 - smoothstep(uReveal - 0.1, uReveal + 0.02, vUv.x);

    float pulse = pow(0.5 + 0.5 * sin(vUv.x * 11.0 - uTime * uSpeed * 6.5 + uPhase), 5.0);
    vec3 color = mix(uColorA, uColorB, vUv.x);
    float intensity = (0.22 + pulse * 0.92) * drawMask * (0.2 + 0.8 * head);

    gl_FragColor = vec4(color * intensity, clamp(intensity * 0.72, 0.0, 0.82));
  }
`;

export default function TimelineThreads({
  progressRef,
  threadDefs,
  reducedMotion = false,
  forceReveal = false,
}) {
  const activeDefs = threadDefs || THREAD_DEFS;
  // Paired fine braided strands (primary + offset harmonic filament) instead of thick neon tubes.
  const threads = useMemo(() => {
    const out = [];
    activeDefs.forEach((def, defIdx) => {
      [0, 1].forEach((strand) => {
        const offsetSign = strand === 0 ? 1 : -1;
        const pts = def.points.map((p, idx) => {
          const wave = strand === 0 ? 0 : Math.sin(idx * 1.9 + defIdx) * 0.28 * offsetSign;
          const vWave = strand === 0 ? 0 : Math.cos(idx * 1.4 + defIdx) * 0.22;
          return new THREE.Vector3(p[0] + wave, p[1] + vWave, p[2]);
        });
        const curve = new THREE.CatmullRomCurve3(pts);
        const radius = strand === 0 ? 0.022 : 0.012;
        const geometry = new THREE.TubeGeometry(curve, 72, radius, 5, false);
        const material = new THREE.ShaderMaterial({
          vertexShader: THREAD_VERT,
          fragmentShader: THREAD_FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uReveal: { value: reducedMotion ? 0.9 : 0 },
            uSpeed: { value: def.speed * (strand === 0 ? 1 : 0.82) },
            uPhase: { value: defIdx * 1.4 + strand * 2.1 },
            uColorA: { value: new THREE.Color(def.colorA) },
            uColorB: { value: new THREE.Color(def.colorB) },
          },
        });
        out.push({ id: `${def.id}-${strand}`, geometry, material });
      });
    });
    return out;
  }, [activeDefs, reducedMotion]);

  useEffect(() => {
    return () => {
      threads.forEach((t) => {
        t.geometry.dispose();
        t.material.dispose();
      });
    };
  }, [threads]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const p = progressRef?.current ?? 0;
    // Gradually weave filaments during Stage 04 (48% -> 76%) or stay visible in Nexus
    const reveal =
      reducedMotion || forceReveal
        ? 0.94
        : THREE.MathUtils.clamp((p - 0.48) / 0.28, 0, 1);

    threads.forEach((t) => {
      if (!reducedMotion) {
        t.material.uniforms.uTime.value += delta;
      }
      t.material.uniforms.uReveal.value = THREE.MathUtils.lerp(
        t.material.uniforms.uReveal.value,
        reveal,
        0.1
      );
    });
  });

  return (
    <group>
      {threads.map((t) => (
        <mesh key={t.id} geometry={t.geometry} material={t.material} />
      ))}
    </group>
  );
}
