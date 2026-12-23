"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export default function CameraController({
  progressRef,
  pointerRef,
  reducedMotion = false,
  isMobile = false,
}) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(0, 0, -1));
  const posScratch = useRef(new THREE.Vector3());
  const lookScratch = useRef(new THREE.Vector3());

  // 6-stage spline framing Earth-616 monumentally on the right at progress 0,
  // then sweeping past all four alternate Earths into the Spacetime Anomaly.
  const { positionCurve, lookCurve } = useMemo(() => {
    const zPull = isMobile ? 3.8 : 0;
    const pos = new THREE.CatmullRomCurve3(
      [
        // Stage 01: Monumental Earth-616 on the right, clean negative space on the left
        new THREE.Vector3(isMobile ? 0.6 : -0.8, 0.45, 8.6 + zPull),
        // Stage 02: Orbital Awakening close sweep
        new THREE.Vector3(4.35, 0.55, 5.2 + zPull * 0.45),
        // Stage 03: Alternate Realities reveal
        new THREE.Vector3(-2.1, 3.8, 12.8 + zPull),
        // Stage 04: Fabric of Reality wide view
        new THREE.Vector3(0.4, 2.5, -5.2),
        // Stage 05: Dimensional Anomaly approach
        new THREE.Vector3(0.75, 1.0, -16.5),
        // Stage 06: Transcendence into dark interior
        new THREE.Vector3(0.6, 0.38, -26.2),
      ],
      false,
      "catmullrom",
      0.42
    );

    const look = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(isMobile ? 1.15 : -0.9, -0.05, 0.0),
        new THREE.Vector3(1.15, -0.08, -0.1),
        new THREE.Vector3(-0.3, -0.35, -13.6),
        new THREE.Vector3(0.25, 0.05, -24.0),
        new THREE.Vector3(0.55, 0.3, -32.0),
        new THREE.Vector3(0.6, 0.35, -36.0),
      ],
      false,
      "catmullrom",
      0.42
    );

    return { positionCurve: pos, lookCurve: look };
  }, [isMobile]);

  useFrame(() => {
    const p = reducedMotion
      ? 0
      : THREE.MathUtils.clamp(progressRef?.current ?? 0, 0, 1);

    positionCurve.getPoint(p, posScratch.current);
    lookCurve.getPoint(p, lookScratch.current);

    const pointerWeight = reducedMotion ? 0 : Math.max(0, 1 - p * 3.2);
    const px = (pointerRef?.current?.x || 0) * pointerWeight;
    const py = (pointerRef?.current?.y || 0) * pointerWeight;

    posScratch.current.x += px * 0.55;
    posScratch.current.y += py * 0.35;

    const lerpFactor = reducedMotion ? 0.16 : 0.085;
    camera.position.lerp(posScratch.current, lerpFactor);
    targetVec.current.lerp(lookScratch.current, lerpFactor);
    camera.lookAt(targetVec.current);
  });

  return null;
}
