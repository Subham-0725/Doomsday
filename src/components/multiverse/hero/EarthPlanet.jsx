"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  earthSurfaceFragmentShader,
  earthSurfaceVertexShader,
} from "./shaders/earthSurface.glsl";
import {
  atmosphereFragmentShader,
  atmosphereVertexShader,
} from "./shaders/atmosphere.glsl";
import {
  cloudsFragmentShader,
  cloudsVertexShader,
} from "./shaders/clouds.glsl";
import { SUN_DIRECTION } from "./earthConfigs";
import RealitySelectionEffect from "../nexus/RealitySelectionEffect";

const SUN_VEC = new THREE.Vector3(...SUN_DIRECTION).normalize();

export default function EarthPlanet({
  config,
  sharedGeometry,
  targetPosition,
  targetRadius,
  reducedMotion = false,
  isMobile = false,
  interactive = false,
  isHovered = false,
  isSelected = false,
  onHover,
  onSelect,
}) {
  const groupRef = useRef(null);
  const planetRef = useRef(null);
  const cloudRef = useRef(null);
  const atmoRef = useRef(null);
  const posScratch = useRef(new THREE.Vector3());
  const desiredPosition = targetPosition || config.position;
  const desiredRadius = targetRadius ?? config.radius;
  const desiredScale = desiredRadius / config.radius;

  const surfaceMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthSurfaceVertexShader,
        fragmentShader: earthSurfaceFragmentShader,
        uniforms: {
          uSunDir: { value: SUN_VEC },
          uOceanDeep: { value: new THREE.Color(config.oceanDeep) },
          uOceanShallow: { value: new THREE.Color(config.oceanShallow) },
          uLandColor: { value: new THREE.Color(config.landColor) },
          uLandHighColor: { value: new THREE.Color(config.landHighColor) },
          uAtmosphereColor: { value: new THREE.Color(config.atmosphereColor) },
          uCityColor: { value: new THREE.Color(config.cityColor) },
          uSeed: { value: config.seed },
          uExposure: { value: config.exposure },
          uCloudCoverage: { value: config.cloudCoverage ?? 0.55 },
          uCloudTime: { value: 0 },
        },
      }),
    [config]
  );

  const cloudsMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: cloudsVertexShader,
        fragmentShader: cloudsFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uSunDir: { value: SUN_VEC },
          uCloudTint: { value: new THREE.Color(config.cloudTint) },
          uSeed: { value: config.seed },
          uOpacity: {
            value: isMobile ? config.cloudOpacity * 0.72 : config.cloudOpacity,
          },
          uCoverage: { value: config.cloudCoverage ?? 0.55 },
          uTime: { value: 0 },
        },
      }),
    [config, isMobile]
  );

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        uniforms: {
          uSunDir: { value: SUN_VEC },
          uColor: { value: new THREE.Color(config.atmosphereColor) },
          uIntensity: {
            value: isMobile
              ? config.atmosphereIntensity * 0.72
              : config.atmosphereIntensity,
          },
        },
      }),
    [config, isMobile]
  );

  useEffect(() => {
    return () => {
      surfaceMaterial.dispose();
      cloudsMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [surfaceMaterial, cloudsMaterial, atmosphereMaterial]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (groupRef.current) {
      posScratch.current.set(desiredPosition[0], desiredPosition[1], desiredPosition[2]);
      if (reducedMotion) {
        groupRef.current.position.copy(posScratch.current);
        groupRef.current.scale.setScalar(desiredScale);
      } else {
        const lerpAmt = 1 - Math.exp(-delta * 6.5);
        groupRef.current.position.lerp(posScratch.current, lerpAmt);
        const curScale = groupRef.current.scale.x;
        const nextScale = THREE.MathUtils.lerp(curScale, desiredScale, lerpAmt);
        groupRef.current.scale.setScalar(nextScale);
      }
    }
    if (!reducedMotion) {
      if (planetRef.current) {
        planetRef.current.rotation.y += config.rotationSpeed * delta;
        planetRef.current.material.uniforms.uCloudTime.value += delta;
      }
      if (cloudRef.current) {
        cloudRef.current.rotation.y += config.cloudSpeed * delta;
        cloudRef.current.material.uniforms.uTime.value += delta;
      }
    }
    if (atmoRef.current) {
      const base = isMobile
        ? config.atmosphereIntensity * 0.72
        : config.atmosphereIntensity;
      const boost = isSelected ? 1.28 : isHovered ? 1.18 : 1.0;
      atmoRef.current.material.uniforms.uIntensity.value = THREE.MathUtils.lerp(
        atmoRef.current.material.uniforms.uIntensity.value,
        base * boost,
        0.1
      );
    }
  });

  const { position, radius, tilt } = config;

  return (
    <group ref={groupRef} position={position} rotation={tilt}>
      {/* Primary planetary sphere (reuses shared unit SphereGeometry) */}
      <mesh
        ref={planetRef}
        geometry={sharedGeometry}
        material={surfaceMaterial}
        scale={radius}
        onPointerOver={
          interactive
            ? (e) => {
                e.stopPropagation();
                onHover?.(config.id);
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
                onSelect?.(config.id);
              }
            : undefined
        }
      />
      {/* Independent translucent swirling cloud deck */}
      <mesh
        ref={cloudRef}
        geometry={sharedGeometry}
        material={cloudsMaterial}
        scale={radius * 1.01}
      />
      {/* Razor-thin Rayleigh + Mie atmospheric limb (1.045× — no marble halo) */}
      <mesh
        ref={atmoRef}
        geometry={sharedGeometry}
        material={atmosphereMaterial}
        scale={radius * 1.045}
      />
      {/* Subtle antique-gold orbital selection arc (Phase 2 Nexus) */}
      <RealitySelectionEffect
        radius={radius}
        active={interactive && isHovered}
        selected={isSelected}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
