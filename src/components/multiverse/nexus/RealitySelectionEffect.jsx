"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const ARC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAG = /* glsl */ `
  precision mediump float;
  uniform float uOpacity;
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    // Thin broken orbital arc with restrained travelling gold highlight
    float seg = smoothstep(0.05, 0.25, abs(sin(vUv.x * 6.28318 * 1.5)));
    float travel = pow(0.5 + 0.5 * sin(vUv.x * 6.28318 - uTime * 1.8), 4.0);
    float alpha = (0.38 + 0.62 * travel) * (0.45 + 0.55 * seg) * uOpacity;
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.92));
  }
`;

export default function RealitySelectionEffect({
  radius,
  active = false,
  selected = false,
  color = "#C6AC7C",
  reducedMotion = false,
}) {
  const ringRef = useRef(null);

  const geometry = useMemo(
    () => new THREE.TorusGeometry(radius * 1.24, Math.max(0.014, radius * 0.008), 8, 96),
    [radius]
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uOpacity: { value: 0 },
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
        },
      }),
    [color]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, rawDelta) => {
    const mesh = ringRef.current;
    if (!mesh) return;
    const mat = mesh.material;
    const delta = Math.min(rawDelta, 0.05);
    const targetOpacity = selected ? 0.92 : active ? 0.62 : 0;

    mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      mat.uniforms.uOpacity.value,
      targetOpacity,
      0.14
    );

    if (!reducedMotion && mat.uniforms.uOpacity.value > 0.02) {
      mat.uniforms.uTime.value += delta;
      mesh.rotation.z += delta * 0.12;
    }

    mesh.visible = mat.uniforms.uOpacity.value > 0.01;
  });

  return (
    <mesh
      ref={ringRef}
      geometry={geometry}
      material={material}
      rotation={[Math.PI * 0.42, 0.18, 0]}
      visible={false}
    />
  );
}
