"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Deterministic Mulberry32 PRNG for reproducible cosmic distribution.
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

const NEBULA_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NEBULA_FRAG = /* glsl */ `
  precision mediump float;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec3(3.1, 1.7, 5.3);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    // Subtle tilted galactic plane dust lane
    float planeDist = abs(d.y * 0.92 + d.x * 0.32 - d.z * 0.16);
    float galacticBand = pow(max(1.0 - planeDist * 1.6, 0.0), 2.8);

    float nLarge = fbm(d * 2.6 + vec3(1.8, -0.9, 2.2));
    float nDetail = fbm(d * 6.2 + vec3(nLarge * 0.85, -1.2, 0.6));
    float dustLane = smoothstep(0.42, 0.72, nDetail) * galacticBand;
    float neb = clamp(galacticBand * (nLarge * 0.75 + nDetail * 0.35), 0.0, 1.0);

    vec3 voidCol = vec3(0.012, 0.020, 0.035);    // #030509
    vec3 midnight = vec3(0.031, 0.051, 0.102);   // #080D1A
    vec3 indigo = vec3(0.090, 0.125, 0.285);     // #172554 toned
    vec3 violet = vec3(0.192, 0.145, 0.380);     // muted #312E81
    vec3 warmCore = vec3(0.280, 0.230, 0.160);   // faint distant gold dust

    vec3 col = mix(voidCol, midnight, smoothstep(0.14, 0.72, nLarge) * 0.65);
    col = mix(col, indigo, neb * 0.34);
    col = mix(col, violet, pow(neb, 2.0) * 0.18);
    col += warmCore * pow(dustLane, 2.4) * 0.14;
    // Carve subtle dark interstellar rifts through the band
    col *= (1.0 - smoothstep(0.54, 0.78, nDetail) * galacticBand * 0.34);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  uniform float uPixelRatio;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (52.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAG = /* glsl */ `
  precision mediump float;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = pow(max(1.0 - d, 0.0), 2.4);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export default function CosmicEnvironment({
  starCount = 2400,
  dustCount = 280,
  pointerRef,
  reducedMotion = false,
}) {
  const dustRef = useRef(null);
  const starsRef = useRef(null);

  const nebulaGeo = useMemo(() => new THREE.SphereGeometry(98, 28, 18), []);
  const nebulaMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: NEBULA_VERT,
        fragmentShader: NEBULA_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  );

  const { starGeo, starMat } = useMemo(() => {
    const rng = createRng(616838);
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const tmpColor = new THREE.Color();

    // Realistic stellar color-temperature palette (blue-white, ivory, warm gold, pale amber)
    const palette = ["#F2EEE4", "#E2E8F0", "#CBD5E1", "#BFDBFE", "#E9D5A1", "#C6AC7C"];

    for (let i = 0; i < starCount; i++) {
      const r = 24 + rng() * 68;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 10;

      tmpColor.set(palette[Math.floor(rng() * palette.length)]);
      const brightness = 0.28 + Math.pow(rng(), 1.8) * 0.72;
      colors[i * 3] = tmpColor.r * brightness;
      colors[i * 3 + 1] = tmpColor.g * brightness;
      colors[i * 3 + 2] = tmpColor.b * brightness;

      // Few bright anchor stars, mostly pinpricks
      sizes[i] = 0.8 + Math.pow(rng(), 3.4) * 2.4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: {
          value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1,
        },
      },
    });

    return { starGeo: geo, starMat: mat };
  }, [starCount]);

  const { dustGeo, dustMat } = useMemo(() => {
    const rng = createRng(10005828);
    const positions = new Float32Array(dustCount * 3);

    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (rng() - 0.5) * 34;
      positions[i * 3 + 1] = (rng() - 0.5) * 18;
      positions[i * 3 + 2] = 6 - rng() * 46;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.055,
      color: "#C6AC7C",
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    return { dustGeo: geo, dustMat: mat };
  }, [dustCount]);

  useEffect(() => {
    return () => {
      nebulaGeo.dispose();
      nebulaMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
    };
  }, [nebulaGeo, nebulaMat, starGeo, starMat, dustGeo, dustMat]);

  useFrame((_, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    const px = pointerRef?.current?.x || 0;
    const py = pointerRef?.current?.y || 0;

    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.002;
      starsRef.current.position.x = THREE.MathUtils.lerp(
        starsRef.current.position.x,
        px * 0.28,
        0.03
      );
      starsRef.current.position.y = THREE.MathUtils.lerp(
        starsRef.current.position.y,
        py * 0.2,
        0.03
      );
    }
    if (dustRef.current) {
      dustRef.current.rotation.z += delta * 0.003;
      dustRef.current.position.x = THREE.MathUtils.lerp(
        dustRef.current.position.x,
        px * 0.62,
        0.04
      );
      dustRef.current.position.y = THREE.MathUtils.lerp(
        dustRef.current.position.y,
        py * 0.4,
        0.04
      );
    }
  });

  return (
    <group>
      <mesh geometry={nebulaGeo} material={nebulaMat} />
      <points ref={starsRef} geometry={starGeo} material={starMat} />
      <points ref={dustRef} geometry={dustGeo} material={dustMat} />
    </group>
  );
}
