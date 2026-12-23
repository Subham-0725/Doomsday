"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Deterministic PRNG for reproducible streak distribution.
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TUNNEL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TUNNEL_FRAG = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    if (uOpacity <= 0.01) discard;
    float angle = vUv.x * 6.28318;
    // Longitudinal rushing energy filaments
    float n1 = noise(vec2(sin(angle) * 4.5 + cos(angle) * 3.0, vUv.y * 8.0 - uTime * 3.8));
    float n2 = noise(vec2(cos(angle) * 8.0, vUv.y * 14.0 - uTime * 6.2));
    float streak = pow(clamp(n1 * 0.65 + n2 * 0.45, 0.0, 1.0), 2.2);

    // Fade tunnel cleanly at near and far edges
    float depthFade = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));

    vec3 blue = vec3(0.49, 0.83, 0.99);     // #7DD3FC Dimensional Blue
    vec3 ivory = vec3(0.95, 0.93, 0.89);    // #F2EEE4 Celestial Ivory
    vec3 emerald = vec3(0.06, 0.72, 0.51);  // #10B981 Timeline Emerald
    vec3 gold = vec3(0.78, 0.67, 0.49);     // #C6AC7C Eternal Gold

    vec3 col = mix(blue, ivory, smoothstep(0.4, 0.9, n2));
    col = mix(col, emerald, smoothstep(0.65, 0.92, n1) * 0.48);
    col = mix(col, gold, pow(streak, 2.4) * 0.45);

    float alpha = streak * depthFade * uOpacity * 0.62;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

export default function LightspeedTransition({
  travelRef,
  isMobile = false,
  isTablet = false,
  reducedMotion = false,
}) {
  const { camera } = useThree();
  const groupRef = useRef(null);
  const tunnelRef = useRef(null);
  const linesRef = useRef(null);
  const travelPhaseRef = useRef(0);

  const count = isMobile ? 550 : isTablet ? 1100 : 2000;

  // Preallocated seed metadata for continuous streak recycling
  const seeds = useMemo(() => {
    const rng = createRng(991024);
    const palette = ["#F2EEE4", "#7DD3FC", "#E2E8F0", "#C6AC7C", "#6EE7B7"];
    const arr = new Array(count);
    for (let i = 0; i < count; i++) {
      const r = 1.4 + rng() * 14.0;
      const a = rng() * Math.PI * 2;
      arr[i] = {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: -rng() * 56,
        speed: 0.65 + rng() * 1.15,
        color: new THREE.Color(palette[Math.floor(rng() * palette.length)]),
      };
    }
    return arr;
  }, [count]);

  const { lineGeo, lineMat } = useMemo(() => {
    const positions = new Float32Array(count * 2 * 3);
    const colors = new Float32Array(count * 2 * 3);
    for (let i = 0; i < count; i++) {
      const c = seeds[i].color;
      const base = i * 6;
      colors[base] = c.r * 0.12;
      colors[base + 1] = c.g * 0.12;
      colors[base + 2] = c.b * 0.12;
      colors[base + 3] = c.r;
      colors[base + 4] = c.g;
      colors[base + 5] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { lineGeo: geo, lineMat: mat };
  }, [count, seeds]);

  const { tunnelGeo, tunnelMat } = useMemo(() => {
    const geo = new THREE.CylinderGeometry(8.2, 4.6, 54, 32, 1, true);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: TUNNEL_VERT,
      fragmentShader: TUNNEL_FRAG,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
    });
    return { tunnelGeo: geo, tunnelMat: mat };
  }, []);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      lineMat.dispose();
      tunnelGeo.dispose();
      tunnelMat.dispose();
    };
  }, [lineGeo, lineMat, tunnelGeo, tunnelMat]);

  useFrame((_, rawDelta) => {
    const grp = groupRef.current;
    if (!grp) return;
    const state = travelRef?.current;
    const intensity = reducedMotion ? 0 : state?.intensity ?? 0;

    if (intensity <= 0.008) {
      grp.visible = false;
      return;
    }

    grp.visible = true;
    grp.position.copy(camera.position);
    grp.quaternion.copy(camera.quaternion);

    const delta = Math.min(rawDelta, 0.05);
    const tunnelOpacity = state?.tunnelOpacity ?? 0;
    const direction = state?.direction ?? 1; // 1 = forward, -1 = reverse

    if (tunnelRef.current) {
      tunnelRef.current.visible = tunnelOpacity > 0.01;
      tunnelRef.current.material.uniforms.uOpacity.value = tunnelOpacity;
      tunnelRef.current.material.uniforms.uTime.value += delta * direction;
    }

    if (linesRef.current) {
      const mat = linesRef.current.material;
      mat.opacity = Math.min(0.92, intensity * 0.96);

      const posAttr = linesRef.current.geometry.attributes.position;
      const arr = posAttr.array;
      const streakLen = 0.6 + intensity * 7.8;
      travelPhaseRef.current += (24 + intensity * 58) * delta * direction;
      const phase = travelPhaseRef.current;

      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        // Stateless modular wrap along Z (avoids mutating memoized seed objects)
        const rawZ = (s.z + s.speed * phase + 56) % 60;
        const z = (rawZ < 0 ? rawZ + 60 : rawZ) - 56;

        const base = i * 6;
        // Tail
        arr[base] = s.x;
        arr[base + 1] = s.y;
        arr[base + 2] = z - streakLen * direction;
        // Head
        arr[base + 3] = s.x;
        arr[base + 4] = s.y;
        arr[base + 5] = z;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh
        ref={tunnelRef}
        position={[0, 0, -24]}
        geometry={tunnelGeo}
        material={tunnelMat}
        visible={false}
      />
      <lineSegments ref={linesRef} geometry={lineGeo} material={lineMat} />
    </group>
  );
}
