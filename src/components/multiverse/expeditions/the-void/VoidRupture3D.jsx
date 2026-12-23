"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const RUPTURE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Single-pass organic SDF dimensional rupture shader:
// - Elongated asymmetric signed distance field deformed by multi-octave value noise
// - Dark volumetric interior (#030205 -> #100A19 -> faint #281A38 swirling filaments)
// - Three boundary layers: pale energy core, fractured violet edge, diffuse atmospheric halo
// - Adaptive noise octaves controlled via uDetail (mobile uses 2 octaves; desktop uses 3)
const RUPTURE_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uOpenAmount;
  uniform float uEdgeIntensity;
  uniform float uCoreOpacity;
  uniform float uOpacity;
  uniform float uAspect;
  uniform float uDetail;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(37.2, 17.5);
    v += a * noise(p);
    p = p * 2.04 + shift;
    a *= 0.5;
    v += a * noise(p);
    if (uDetail > 0.5) {
      p = p * 2.06 + shift;
      a *= 0.5;
      v += a * noise(p);
    }
    return v;
  }

  void main() {
    if (uOpacity <= 0.002) discard;

    // Aspect-corrected local space centered on the rupture
    vec2 p = vUv - vec2(0.5);
    p.x *= uAspect;

    // Subtle organic warp so the tear never looks symmetrical or circular
    float nLarge = fbm(p * 2.2 + vec2(0.0, uTime * 0.14));
    float nMed = fbm(p * 4.8 - vec2(uTime * 0.18, uTime * 0.09));
    vec2 warped = p;
    warped.x += (nLarge - 0.5) * 0.24 + sin(p.y * 2.4 + uTime * 0.35) * 0.045;
    warped.y += (nMed - 0.5) * 0.08;

    // Non-uniform elongated opening that widens from a narrow tear into a full crossing
    float rx = mix(0.012, 1.38, smoothstep(0.0, 1.0, uOpenAmount));
    float ry = mix(0.18, 1.25, smoothstep(0.0, 0.92, uOpenAmount));
    float verticalTaper = 1.0 - smoothstep(0.0, ry, abs(warped.y));
    float localWidth = max(0.004, rx * (0.38 + 0.62 * verticalTaper));

    // Signed distance to organic tear boundary (negative = inside void core)
    float distY = max(0.0, abs(warped.y) - ry * 0.72);
    float distX = abs(warped.x) - localWidth * (0.82 + nMed * 0.42);
    float sdf = length(vec2(max(distX, 0.0), distY)) + min(max(distX, distY), 0.0);

    // Subtle outer gravitational-lensing style shimmer ring
    float coreMask = 1.0 - smoothstep(-0.025, 0.015, sdf);
    float innerEdge = exp(-abs(sdf) * 58.0) * (0.55 + 0.45 * nMed);
    float midEdge = exp(-abs(sdf) * 14.5) * (0.6 + 0.4 * nLarge);
    float outerHalo = exp(-max(sdf, 0.0) * 4.2) * (0.45 + 0.55 * nLarge);

    // Flowing directional energy along the vertical tear
    float flow = fbm(vec2(warped.y * 3.8 - uTime * 0.55, abs(sdf) * 12.0 + uTime * 0.2));
    float innerFilaments = fbm(warped * 3.4 + vec2(uTime * 0.12, -uTime * 0.22));
    float depthFade = smoothstep(0.0, 0.36, -sdf);

    vec3 absDark = vec3(0.012, 0.008, 0.02);     // #030205
    vec3 deepVoid = vec3(0.063, 0.039, 0.098);   // #100A19
    vec3 tempShadow = vec3(0.157, 0.102, 0.22);  // #281A38
    vec3 fracViolet = vec3(0.396, 0.267, 0.498); // #65447F
    vec3 highlight = vec3(0.647, 0.541, 0.761);  // #A58AC2
    vec3 paleCore = vec3(0.831, 0.776, 0.886);   // #D4C6E2

    // Internal depth color (dominant dark core with faint swirling violet filaments)
    vec3 coreCol = mix(tempShadow, deepVoid, smoothstep(0.0, 0.18, -sdf));
    coreCol = mix(coreCol, absDark, depthFade);
    coreCol += tempShadow * pow(innerFilaments, 2.8) * (1.0 - depthFade * 0.55) * 0.9;

    // Combine core + three boundary layers
    vec3 col = coreCol * coreMask * uCoreOpacity;
    col += fracViolet * outerHalo * 0.52 * uEdgeIntensity;
    col += mix(fracViolet, highlight, flow) * midEdge * 0.92 * uEdgeIntensity;
    col += paleCore * innerEdge * (0.55 + 0.65 * flow) * uEdgeIntensity;

    float alpha = clamp(
      coreMask * uCoreOpacity +
      midEdge * 0.78 * uEdgeIntensity +
      outerHalo * 0.42 * uEdgeIntensity +
      innerEdge * 0.85 * uEdgeIntensity,
      0.0,
      1.0
    ) * uOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Single-canvas GLSL SDF Dimensional Rupture + inward temporal debris particles.
// Driven exclusively via ruptureRef uniforms (zero React re-renders per frame).
export default function VoidRupture3D({
  ruptureRef,
  isMobile = false,
  reducedMotion = false,
}) {
  const { size } = useThree();
  const quadRef = useRef(null);
  const pointsRef = useRef(null);
  const particleCount = isMobile ? 42 : 128;

  const { planeGeo, shaderMat, pGeo, pMat, seeds } = useMemo(() => {
    const pg = new THREE.PlaneGeometry(2, 2);
    const sm = new THREE.ShaderMaterial({
      vertexShader: RUPTURE_VERT,
      fragmentShader: RUPTURE_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpenAmount: { value: 0 },
        uEdgeIntensity: { value: 1 },
        uCoreOpacity: { value: 1 },
        uOpacity: { value: 0 },
        uAspect: { value: 16 / 9 },
        uDetail: { value: isMobile ? 0 : 1 },
      },
    });

    const rng = mulberry32(838005);
    const positions = new Float32Array(particleCount * 3);
    const s = [];
    for (let i = 0; i < particleCount; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = 0.45 + rng() * 1.45;
      s.push({
        angle,
        dist,
        speed: 0.25 + rng() * 0.45,
        yScale: 0.65 + rng() * 0.75,
        phase: rng() * Math.PI * 2,
      });
      positions[i * 3] = Math.cos(angle) * dist * 1.3;
      positions[i * 3 + 1] = Math.sin(angle) * dist * 0.9;
      positions[i * 3 + 2] = -2.2;
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const ptMat = new THREE.PointsMaterial({
      color: "#A58AC2",
      size: isMobile ? 0.045 : 0.036,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { planeGeo: pg, shaderMat: sm, pGeo: ptGeo, pMat: ptMat, seeds: s };
  }, [isMobile, particleCount]);

  useEffect(() => {
    return () => {
      planeGeo.dispose();
      shaderMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    };
  }, [planeGeo, shaderMat, pGeo, pMat]);

  useFrame(({ clock }) => {
    const state = ruptureRef?.current;
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    const quad = quadRef.current;
    if (quad?.material?.uniforms) {
      const u = quad.material.uniforms;
      u.uTime.value = t;
      u.uAspect.value = size.width / Math.max(size.height, 1);
      u.uOpenAmount.value = state?.openAmount ?? 0;
      u.uEdgeIntensity.value = state?.edgeIntensity ?? 1;
      u.uCoreOpacity.value = state?.coreOpacity ?? 1;
      u.uOpacity.value = state?.opacity ?? 0;
    }

    const pts = pointsRef.current;
    if (pts?.material && pts.geometry?.attributes?.position) {
      const pOpacity = (state?.particleIntensity ?? 0) * (state?.opacity ?? 0);
      pts.material.opacity = reducedMotion ? 0 : pOpacity * 0.72;
      if (pOpacity > 0.01 && !reducedMotion) {
        const attr = pts.geometry.attributes.position;
        const arr = attr.array;
        for (let i = 0; i < particleCount; i++) {
          const d = seeds[i];
          const progress = (t * d.speed + d.phase) % 1;
          // Draw particles inward toward the dark rupture core
          const r = d.dist * (1.0 - progress * 0.86);
          arr[i * 3] = Math.cos(d.angle + progress * 0.25) * r * 1.45;
          arr[i * 3 + 1] = Math.sin(d.angle) * r * d.yScale;
          arr[i * 3 + 2] = -2.2 + progress * 0.6;
        }
        attr.needsUpdate = true;
      }
    }
  });

  return (
    <>
      <mesh
        ref={quadRef}
        geometry={planeGeo}
        material={shaderMat}
        frustumCulled={false}
        renderOrder={999}
      />
      <points
        ref={pointsRef}
        geometry={pGeo}
        material={pMat}
        frustumCulled={false}
        renderOrder={998}
      />
    </>
  );
}

