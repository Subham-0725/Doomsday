"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  NEXUS_DEFAULT_ORBIT,
  NEXUS_DEFAULT_TARGET,
  REALITY_BY_ID,
} from "../data/realities";

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Single authoritative camera controller managing Phase 1 (scroll) + Phase 2.1 (Lightspeed Breach,
// Nexus exploration, short dimensional jumps, and selected-Earth overview orbit).
export default function NexusCameraController({
  mode,
  selectedId,
  nexusLayout,
  fittedOrbitRadius,
  progressRef,
  pointerRef,
  orbitRef,
  planetOrbitRef,
  resetTick,
  reducedMotion = false,
  isMobile = false,
  onTravelFrame,
  onEntrySettled,
  onApproachSettled,
  onReturnSettled,
}) {
  const { camera, size } = useThree();
  const baseFov = nexusLayout?.fov ?? (isMobile ? 54 : 44);
  const nexusTarget = nexusLayout?.target || NEXUS_DEFAULT_TARGET;
  const nexusOrbitDefaults = nexusLayout?.orbit || NEXUS_DEFAULT_ORBIT;
  const defaultRadius = fittedOrbitRadius ?? nexusOrbitDefaults.radius;

  const currentTarget = useRef(new THREE.Vector3(-10.8, 2.5, -12.0));
  const posScratch = useRef(new THREE.Vector3());
  const lookScratch = useRef(new THREE.Vector3());
  const fwdScratch = useRef(new THREE.Vector3());
  const rightScratch = useRef(new THREE.Vector3());
  const upVec = useRef(new THREE.Vector3(0, 1, 0));

  // Transition start snapshots
  const startPosRef = useRef(new THREE.Vector3());
  const startTargetRef = useRef(new THREE.Vector3());
  const transitionElapsed = useRef(0);
  const lastModeRef = useRef(mode);

  // Saved Nexus orbit before jumping to a reality
  const savedOrbitRef = useRef({ ...NEXUS_DEFAULT_ORBIT });

  // Local damped orbit state owned solely by this controller
  const smoothNexusOrbit = useRef({
    theta: nexusOrbitDefaults.theta,
    phi: nexusOrbitDefaults.phi,
    radius: defaultRadius,
  });

  const smoothPlanetOrbit = useRef({
    theta: 0,
    phi: 1.42,
  });

  const getRealityPlacement = (reality) => {
    const p = nexusLayout?.placements?.[reality.id];
    if (p) return p;
    return { position: reality.position, radius: reality.radius };
  };

  const { positionCurve, lookCurve } = useMemo(() => {
    const zPull = isMobile ? 3.8 : 0;
    const pos = new THREE.CatmullRomCurve3(
      [
        // Stage 01: Monumental Earth-616 [-9.2, 2.5, -12.0] on the right, BEYOND REALITY on the left
        new THREE.Vector3(isMobile ? -9.2 : -10.9, 2.85, -4.6 + zPull),
        // Stage 02: Orbital Awakening sweep around Earth-616
        new THREE.Vector3(-6.4, 2.9, -7.2 + zPull * 0.45),
        // Stage 03: Pull back to reveal all 4 alternate realities symmetrically balanced
        new THREE.Vector3(0.0, 2.4, 16.5 + zPull),
        // Stage 04: Fabric of Reality gliding inward
        new THREE.Vector3(0.0, 1.4, 4.5),
        // Stage 05: Dimensional Anomaly approach toward central Void
        new THREE.Vector3(0.0, 0.4, -3.5),
        // Stage 06: Transcendence into the Void
        new THREE.Vector3(0.0, -0.25, -10.2),
      ],
      false,
      "catmullrom",
      0.42
    );

    const look = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(isMobile ? -9.2 : -10.85, 2.5, -12.0),
        new THREE.Vector3(-9.1, 2.45, -12.0),
        new THREE.Vector3(0.0, -0.1, -14.0),
        new THREE.Vector3(0.0, -0.2, -16.5),
        new THREE.Vector3(0.0, -0.3, -18.5),
        new THREE.Vector3(0.0, -0.35, -19.2),
      ],
      false,
      "catmullrom",
      0.42
    );

    return { positionCurve: pos, lookCurve: look };
  }, [isMobile]);

  useEffect(() => {
    if (resetTick > 0) {
      smoothNexusOrbit.current.theta = nexusOrbitDefaults.theta;
      smoothNexusOrbit.current.phi = nexusOrbitDefaults.phi;
      smoothNexusOrbit.current.radius = defaultRadius;
      if (orbitRef?.current) {
        orbitRef.current.theta = nexusOrbitDefaults.theta;
        orbitRef.current.phi = nexusOrbitDefaults.phi;
        orbitRef.current.radius = defaultRadius;
        orbitRef.current.targetTheta = nexusOrbitDefaults.theta;
        orbitRef.current.targetPhi = nexusOrbitDefaults.phi;
        orbitRef.current.targetRadius = defaultRadius;
      }
    }
  }, [resetTick, nexusOrbitDefaults.theta, nexusOrbitDefaults.phi, defaultRadius, orbitRef]);

  useEffect(() => {
    const prev = lastModeRef.current;
    lastModeRef.current = mode;

    startPosRef.current.copy(camera.position);
    startTargetRef.current.copy(currentTarget.current);
    transitionElapsed.current = 0;

    if (mode === "NEXUS_ENTRY") {
      smoothNexusOrbit.current = {
        theta: nexusOrbitDefaults.theta,
        phi: nexusOrbitDefaults.phi,
        radius: defaultRadius,
      };
      if (orbitRef?.current) {
        orbitRef.current.targetTheta = nexusOrbitDefaults.theta;
        orbitRef.current.targetPhi = nexusOrbitDefaults.phi;
        orbitRef.current.targetRadius = defaultRadius;
      }
    }

    if (mode === "REALITY_APPROACH" && prev === "NEXUS_EXPLORE") {
      savedOrbitRef.current = {
        theta: smoothNexusOrbit.current.theta,
        phi: smoothNexusOrbit.current.phi,
        radius: smoothNexusOrbit.current.radius,
      };
      const reality = selectedId ? REALITY_BY_ID[selectedId] : null;
      if (reality) {
        smoothPlanetOrbit.current.theta = reality.defaultTheta ?? 0;
        smoothPlanetOrbit.current.phi = reality.defaultPhi ?? 1.42;
      }
    }

    if (mode === "RETURN_TO_NEXUS") {
      smoothNexusOrbit.current.theta = savedOrbitRef.current.theta;
      smoothNexusOrbit.current.phi = savedOrbitRef.current.phi;
      smoothNexusOrbit.current.radius = savedOrbitRef.current.radius;
      if (orbitRef?.current) {
        orbitRef.current.targetTheta = savedOrbitRef.current.theta;
        orbitRef.current.targetPhi = savedOrbitRef.current.phi;
        orbitRef.current.targetRadius = savedOrbitRef.current.radius;
      }
    }
  }, [mode, selectedId, camera, nexusOrbitDefaults.theta, nexusOrbitDefaults.phi, defaultRadius, orbitRef]);

  const computeOrbitPos = (target, theta, phi, radius, out) => {
    const sinPhi = Math.sin(phi);
    out.set(
      target[0] + radius * sinPhi * Math.sin(theta),
      target[1] + radius * Math.cos(phi),
      target[2] + radius * sinPhi * Math.cos(theta)
    );
  };

  // Compute camera-relative framing target so EVERY reality sits identically on the right (desktop)
  // or upper-center (mobile) regardless of responsive world position or orbit angle.
  const computeRealityFraming = (reality, theta, phi, outPos, outLook) => {
    const placement = getRealityPlacement(reality);
    const aspect = size.width / Math.max(size.height, 1);
    const aspectScale = THREE.MathUtils.clamp(aspect / 1.5, 0.82, 1.15);
    const dist = isMobile
      ? reality.kind === "void"
        ? 16.5 * (placement.radius / 3.4)
        : placement.radius * 3.95
      : (reality.orbitDistance / aspectScale) * 1.02;

    computeOrbitPos(placement.position, theta, phi, dist, outPos);

    fwdScratch.current
      .set(
        placement.position[0] - outPos.x,
        placement.position[1] - outPos.y,
        placement.position[2] - outPos.z
      )
      .normalize();
    rightScratch.current.crossVectors(fwdScratch.current, upVec.current).normalize();

    outLook.set(...placement.position);
    if (isMobile) {
      outLook.y -= placement.radius * 0.42;
    } else {
      // Shift target LEFT along camera-right so the planet renders cleanly on the RIGHT half
      const shiftAmount = reality.kind === "void" ? 2.1 : placement.radius * 0.68;
      outLook.addScaledVector(rightScratch.current, -shiftAmount);
    }
  };

  useFrame((state, rawDelta) => {
    const cam = state.camera;
    const gl = state.gl;
    const delta = Math.min(rawDelta, 0.05);

    const setFov = (targetFov, amt = 0.14) => {
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, amt);
        cam.updateProjectionMatrix();
      }
    };

    gl.setClearAlpha(1);

    // ── Phase 1: Scroll-driven cinematic journey ──
    if (mode === "HERO_CINEMATIC") {
      onTravelFrame?.(0, 0, 1);
      setFov(baseFov, 0.12);

      const p = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(progressRef?.current ?? 0, 0, 1);
      positionCurve.getPoint(p, posScratch.current);
      lookCurve.getPoint(p, lookScratch.current);

      const pointerWeight = reducedMotion ? 0 : Math.max(0, 1 - p * 3.2);
      posScratch.current.x += (pointerRef?.current?.x || 0) * pointerWeight * 0.55;
      posScratch.current.y += (pointerRef?.current?.y || 0) * pointerWeight * 0.35;

      const lerpFactor = reducedMotion ? 0.18 : 0.085;
      camera.position.lerp(posScratch.current, lerpFactor);
      currentTarget.current.lerp(lookScratch.current, lerpFactor);
      camera.lookAt(currentTarget.current);
      return;
    }

    // ── Phase 2.1A: The Lightspeed Breach (3.5s) ──
    if (mode === "NEXUS_ENTRY") {
      const dur = reducedMotion ? 0.45 : 3.5;
      transitionElapsed.current += delta;
      const t = THREE.MathUtils.clamp(transitionElapsed.current / dur, 0, 1);

      computeOrbitPos(
        nexusTarget,
        nexusOrbitDefaults.theta,
        nexusOrbitDefaults.phi,
        defaultRadius,
        posScratch.current
      );
      lookScratch.current.set(...nexusTarget);

      const eased = easeInOutCubic(t);
      camera.position.lerpVectors(startPosRef.current, posScratch.current, eased);
      currentTarget.current.lerpVectors(
        startTargetRef.current,
        lookScratch.current,
        eased
      );
      camera.lookAt(currentTarget.current);

      if (!reducedMotion) {
        // Bell curve peaks cleanly during Stage 03 (0.9–2.2s)
        const streakIntensity = Math.sin(t * Math.PI);
        const tunnelOpacity = THREE.MathUtils.clamp(
          Math.sin(THREE.MathUtils.clamp((t - 0.12) / 0.72, 0, 1) * Math.PI) * 1.15,
          0,
          1
        );
        onTravelFrame?.(streakIntensity, tunnelOpacity, 1);
        setFov(baseFov + streakIntensity * 22, 0.22);
      } else {
        onTravelFrame?.(0, 0, 1);
        setFov(baseFov, 0.25);
      }

      if (t >= 1) {
        onTravelFrame?.(0, 0, 1);
        setFov(baseFov, 0.4);
        onEntrySettled?.();
      }
      return;
    }

    // ── Phase 2.1C: Free Nexus exploration orbit ──
    if (mode === "NEXUS_EXPLORE") {
      onTravelFrame?.(0, 0, 1);
      setFov(baseFov, 0.1);

      const orbit = orbitRef?.current;
      const smooth = smoothNexusOrbit.current;
      if (orbit) {
        const damp = reducedMotion ? 0.25 : 0.075;
        smooth.theta = THREE.MathUtils.lerp(smooth.theta, orbit.targetTheta, damp);
        smooth.phi = THREE.MathUtils.lerp(smooth.phi, orbit.targetPhi, damp);
        smooth.radius = THREE.MathUtils.lerp(smooth.radius, orbit.targetRadius, damp);
      }

      computeOrbitPos(
        nexusTarget,
        smooth.theta,
        smooth.phi,
        smooth.radius,
        posScratch.current
      );
      lookScratch.current.set(...nexusTarget);

      camera.position.lerp(posScratch.current, reducedMotion ? 0.25 : 0.09);
      currentTarget.current.lerp(lookScratch.current, reducedMotion ? 0.25 : 0.09);
      camera.lookAt(currentTarget.current);
      return;
    }

    // ── Phase 2.1E: Short directional jump to selected reality (1.35s) ──
    if (mode === "REALITY_APPROACH" && selectedId) {
      const reality = REALITY_BY_ID[selectedId];
      if (!reality) return;

      const dur = reducedMotion ? 0.35 : 1.35;
      transitionElapsed.current += delta;
      const t = THREE.MathUtils.clamp(transitionElapsed.current / dur, 0, 1);

      computeRealityFraming(
        reality,
        reality.defaultTheta ?? 0,
        reality.defaultPhi ?? 1.42,
        posScratch.current,
        lookScratch.current
      );

      const eased = easeInOutCubic(t);
      camera.position.lerpVectors(startPosRef.current, posScratch.current, eased);
      currentTarget.current.lerpVectors(
        startTargetRef.current,
        lookScratch.current,
        eased
      );
      camera.lookAt(currentTarget.current);

      if (!reducedMotion) {
        const streak = Math.sin(t * Math.PI) * 0.65;
        onTravelFrame?.(streak, 0, 1);
        setFov(baseFov + streak * 14, 0.2);
      }

      if (t >= 1) {
        onTravelFrame?.(0, 0, 1);
        setFov(baseFov, 0.35);
        onApproachSettled?.();
      }
      return;
    }

    // ── Phase 2.1G: Interactive Selected-Earth Overview Orbit ──
    if (mode === "REALITY_OVERVIEW" && selectedId) {
      onTravelFrame?.(0, 0, 1);
      setFov(baseFov, 0.12);

      const reality = REALITY_BY_ID[selectedId];
      if (!reality) return;

      const pOrbit = planetOrbitRef?.current;
      const smooth = smoothPlanetOrbit.current;
      if (pOrbit) {
        smooth.theta = THREE.MathUtils.lerp(smooth.theta, pOrbit.targetTheta, 0.08);
        smooth.phi = THREE.MathUtils.lerp(smooth.phi, pOrbit.targetPhi, 0.08);
      }

      computeRealityFraming(
        reality,
        smooth.theta,
        smooth.phi,
        posScratch.current,
        lookScratch.current
      );

      camera.position.lerp(posScratch.current, 0.1);
      currentTarget.current.lerp(lookScratch.current, 0.1);
      camera.lookAt(currentTarget.current);
      return;
    }

    // ── Phase 3.1A: Live 3D Orbital Dive toward Earth-616 (keeps Earth visible!) ──
    if (mode === "EXPEDITION_DESCENT" && selectedId) {
      const reality = REALITY_BY_ID[selectedId];
      if (!reality) return;
      const placement = getRealityPlacement(reality);
      const dur = reducedMotion ? 0.5 : 2.3;
      transitionElapsed.current += delta;
      const t = THREE.MathUtils.clamp(transitionElapsed.current / dur, 0, 1);
      const eased = easeInOutCubic(t);

      // Dive smoothly from overview down to low-orbit horizon.
      // Keep Earth-828 slightly further back (1.65x) so procedural terrain never turns blurry.
      const startDist = isMobile ? placement.radius * 3.95 : reality.orbitDistance;
      const endDist =
        placement.radius *
        (reality.id === "earth-828" ||
        reality.id === "earth-10005" ||
        reality.id === "earth-838"
          ? 1.65
          : 1.18);
      const dist = THREE.MathUtils.lerp(startDist, endDist, eased);

      computeOrbitPos(
        placement.position,
        smoothPlanetOrbit.current.theta + eased * 0.25,
        THREE.MathUtils.lerp(smoothPlanetOrbit.current.phi, 1.24, eased),
        dist,
        posScratch.current
      );
      lookScratch.current.set(
        placement.position[0],
        placement.position[1] + placement.radius * 0.16,
        placement.position[2]
      );

      camera.position.lerp(posScratch.current, 0.18);
      currentTarget.current.lerp(lookScratch.current, 0.18);
      camera.lookAt(currentTarget.current);
      setFov(baseFov + Math.sin(t * Math.PI) * 14, 0.18);
      return;
    }

    // ── Phase 3.1G: Live 3D Orbital Ascent back to Earth-616 overview ──
    if (mode === "EXPEDITION_ASCENT" && selectedId) {
      const reality = REALITY_BY_ID[selectedId];
      if (!reality) return;
      const dur = reducedMotion ? 0.45 : 2.4;
      transitionElapsed.current += delta;
      const t = THREE.MathUtils.clamp(transitionElapsed.current / dur, 0, 1);
      const eased = easeInOutCubic(t);

      computeRealityFraming(
        reality,
        smoothPlanetOrbit.current.theta,
        smoothPlanetOrbit.current.phi,
        posScratch.current,
        lookScratch.current
      );
      camera.position.lerp(posScratch.current, 0.04 + eased * 0.1);
      currentTarget.current.lerp(lookScratch.current, 0.04 + eased * 0.1);
      camera.lookAt(currentTarget.current);
      setFov(baseFov + (1 - eased) * 8, 0.16);
      return;
    }

    // ── Phase 2.1G: Reverse jump back to saved Nexus orbit (1.15s) ──
    if (mode === "RETURN_TO_NEXUS") {
      const dur = reducedMotion ? 0.35 : 1.15;
      transitionElapsed.current += delta;
      const t = THREE.MathUtils.clamp(transitionElapsed.current / dur, 0, 1);

      computeOrbitPos(
        nexusTarget,
        savedOrbitRef.current.theta,
        savedOrbitRef.current.phi,
        savedOrbitRef.current.radius,
        posScratch.current
      );
      lookScratch.current.set(...nexusTarget);

      const eased = easeInOutCubic(t);
      camera.position.lerpVectors(startPosRef.current, posScratch.current, eased);
      currentTarget.current.lerpVectors(
        startTargetRef.current,
        lookScratch.current,
        eased
      );
      camera.lookAt(currentTarget.current);

      if (!reducedMotion) {
        const streak = Math.sin(t * Math.PI) * 0.55;
        onTravelFrame?.(streak, 0, -1);
        setFov(baseFov + streak * 10, 0.2);
      }

      if (t >= 1) {
        onTravelFrame?.(0, 0, 1);
        setFov(baseFov, 0.35);
        onReturnSettled?.();
      }
    }
  });

  return null;
}
