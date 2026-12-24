"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RIFT_POSITION } from "./earthConfigs";
import {
  dimensionalRiftFragmentShader,
  dimensionalRiftVertexShader,
} from "./shaders/dimensionalRift.glsl";

export default function DimensionalRift({
  progressRef,
  targetPosition,
  targetScale = 1,
  reducedMotion = false,
  isMobile = false,
  interactive = false,
  isHovered = false,
  isSelected = false,
  onHover,
  onSelect,
  forceReveal = false,
}) {
  const groupRef = useRef(null);
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const posScratch = useRef(new THREE.Vector3());
  const desiredPosition = targetPosition || RIFT_POSITION;

  const geometry = useMemo(() => new THREE.PlaneGeometry(16, 16, 1, 1), []);
  const outerMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dimensionalRiftVertexShader,
        fragmentShader: dimensionalRiftFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: reducedMotion ? 0.55 : 0.1 },
          uIntensity: { value: isMobile ? 0.72 : 0.92 },
          uLayerOffset: { value: 0.0 },
        },
      }),
    [reducedMotion, isMobile]
  );

  const innerMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dimensionalRiftVertexShader,
        fragmentShader: dimensionalRiftFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: reducedMotion ? 0.45 : 0.08 },
          uIntensity: { value: isMobile ? 0.52 : 0.68 },
          uLayerOffset: { value: 3.1 },
        },
      }),
    [reducedMotion, isMobile]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      outerMaterial.dispose();
      innerMaterial.dispose();
    };
  }, [geometry, outerMaterial, innerMaterial]);

  useFrame((state, rawDelta) => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer) return;

    const delta = Math.min(rawDelta, 0.05);
    if (groupRef.current) {
      posScratch.current.set(desiredPosition[0], desiredPosition[1], desiredPosition[2]);
      if (reducedMotion) {
        groupRef.current.position.copy(posScratch.current);
        groupRef.current.scale.setScalar(targetScale);
      } else {
        const lerpAmt = 1 - Math.exp(-delta * 6.5);
        groupRef.current.position.lerp(posScratch.current, lerpAmt);
        const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, lerpAmt);
        groupRef.current.scale.setScalar(nextScale);
      }
    }
    const p = progressRef?.current ?? 0;
    const targetReveal = forceReveal
      ? isSelected
        ? 1.0
        : isHovered
          ? 0.96
          : 0.78
      : reducedMotion
        ? 0.55
        : THREE.MathUtils.clamp(0.1 + (p - 0.56) * 2.2, 0.1, 1.0);

    if (!reducedMotion) {
      outer.material.uniforms.uTime.value += delta;
      if (inner) inner.material.uniforms.uTime.value += delta * 1.25;
    }

    outer.material.uniforms.uReveal.value = THREE.MathUtils.lerp(
      outer.material.uniforms.uReveal.value,
      targetReveal,
      0.08
    );
    outer.lookAt(state.camera.position);

    if (inner) {
      inner.material.uniforms.uReveal.value = THREE.MathUtils.lerp(
        inner.material.uniforms.uReveal.value,
        targetReveal * 0.85,
        0.08
      );
      inner.lookAt(state.camera.position);
      inner.rotation.z += delta * (reducedMotion ? 0 : 0.03);
    }
  });

  return (
    <group ref={groupRef} position={RIFT_POSITION}>
      {/* Primary warped accretion shell */}
      <mesh
        ref={outerRef}
        geometry={geometry}
        material={outerMaterial}
        onPointerOver={
          interactive
            ? (e) => {
                e.stopPropagation();
                onHover?.("the-void");
              }
            : undefined
        }
        onPointerOut={
          interactive
            ? (e) => {
                e.stopPropagation();
                onHover?.(null);
              }
            : undefined
        }
        onClick={
          interactive
            ? (e) => {
                e.stopPropagation();
                onSelect?.("the-void");
              }
            : undefined
        }
      />
      {/* Secondary deeper counter-drifting anomaly filament layer */}
      <mesh
        ref={innerRef}
        position={[0, 0, -1.8]}
        scale={0.78}
        geometry={geometry}
        material={innerMaterial}
      />
    </group>
  );
}
