"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import EarthPlanet from "./EarthPlanet";
import CosmicEnvironment from "./CosmicEnvironment";
import TimelineThreads from "./TimelineThreads";
import DimensionalRift from "./DimensionalRift";
import NexusCameraController from "../nexus/NexusCameraController";
import LightspeedTransition from "../nexus/LightspeedTransition";
import RealityLabelProjector from "../nexus/RealityLabelProjector";
import VoidRupture3D from "../expeditions/the-void/VoidRupture3D";
import { EARTH_CONFIGS } from "./earthConfigs";

function MultiverseScene({
  mode,
  selectedId,
  hoveredId,
  showVoidRupture,
  voidRuptureRef,
  progressRef,
  pointerRef,
  orbitRef,
  planetOrbitRef,
  onLabelProject,
  resetTick,
  reducedMotion,
  isMobile,
  isTablet,
  onHoverReality,
  onSelectReality,
  onEntrySettled,
  onApproachSettled,
  onReturnSettled,
}) {
  const travelRef = useRef({ intensity: 0, tunnelOpacity: 0, direction: 1 });

  const handleTravelFrame = useCallback((intensity, tunnelOpacity, direction) => {
    travelRef.current.intensity = intensity;
    travelRef.current.tunnelOpacity = tunnelOpacity;
    travelRef.current.direction = direction;
  }, []);

  const segments = isMobile ? 40 : isTablet ? 56 : 72;
  const starCount = isMobile ? 1100 : isTablet ? 1800 : 2500;
  const dustCount = isMobile ? 110 : isTablet ? 200 : 280;
  const interactive = mode === "NEXUS_EXPLORE";
  const inNexus = mode !== "HERO_CINEMATIC";

  const sharedSphereGeometry = useMemo(
    () => new THREE.SphereGeometry(1, segments, Math.round(segments * 0.75)),
    [segments]
  );

  useEffect(() => {
    return () => {
      sharedSphereGeometry.dispose();
    };
  }, [sharedSphereGeometry]);

  return (
    <>
      <CosmicEnvironment
            starCount={starCount}
            dustCount={dustCount}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />

          {EARTH_CONFIGS.map((cfg) => (
            <EarthPlanet
              key={cfg.id}
              config={cfg}
              sharedGeometry={sharedSphereGeometry}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
              interactive={interactive}
              isHovered={hoveredId === cfg.id}
              isSelected={selectedId === cfg.id && inNexus}
              onHover={onHoverReality}
              onSelect={onSelectReality}
            />
          ))}

          <TimelineThreads
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            forceReveal={inNexus}
          />
          <DimensionalRift
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            interactive={interactive}
            isHovered={hoveredId === "the-void"}
            isSelected={selectedId === "the-void" && inNexus}
            onHover={onHoverReality}
            onSelect={onSelectReality}
            forceReveal={inNexus}
          />

          <LightspeedTransition
            travelRef={travelRef}
            isMobile={isMobile}
            isTablet={isTablet}
            reducedMotion={reducedMotion}
          />

          <RealityLabelProjector
            active={mode === "NEXUS_EXPLORE"}
            onProject={onLabelProject}
          />

          {showVoidRupture && (
            <VoidRupture3D
              ruptureRef={voidRuptureRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          )}

      <NexusCameraController
        mode={mode}
        selectedId={selectedId}
        progressRef={progressRef}
        pointerRef={pointerRef}
        orbitRef={orbitRef}
        planetOrbitRef={planetOrbitRef}
        resetTick={resetTick}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        onTravelFrame={handleTravelFrame}
        onEntrySettled={onEntrySettled}
        onApproachSettled={onApproachSettled}
        onReturnSettled={onReturnSettled}
      />
    </>
  );
}

export default function MultiverseCanvas({
  mode,
  selectedId,
  hoveredId,
  showVoidRupture,
  voidRuptureRef,
  progressRef,
  pointerRef,
  orbitRef,
  planetOrbitRef,
  onLabelProject,
  resetTick,
  reducedMotion,
  isMobile,
  isTablet,
  isActive,
  onReady,
  onContextLost,
  onHoverReality,
  onSelectReality,
  onEntrySettled,
  onApproachSettled,
  onReturnSettled,
}) {
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, moved: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dpr = isMobile ? [1, 1.25] : isTablet ? [1, 1.5] : [1, 1.85];
  const canOrbit = mode === "NEXUS_EXPLORE" || mode === "REALITY_OVERVIEW";

  const handlePointerDown = (e) => {
    if (!canOrbit) return;
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: 0,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!canOrbit || !dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.moved += Math.abs(dx) + Math.abs(dy);

    if (dragRef.current.moved > 5) {
      if (mode === "NEXUS_EXPLORE" && orbitRef?.current) {
        orbitRef.current.targetTheta -= dx * 0.0052;
        orbitRef.current.targetPhi = THREE.MathUtils.clamp(
          orbitRef.current.targetPhi - dy * 0.0042,
          0.62,
          2.28
        );
      } else if (mode === "REALITY_OVERVIEW" && planetOrbitRef?.current) {
        planetOrbitRef.current.targetTheta -= dx * 0.006;
        planetOrbitRef.current.targetPhi = THREE.MathUtils.clamp(
          planetOrbitRef.current.targetPhi - dy * 0.0045,
          0.85,
          2.15
        );
      }
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const cursor = canOrbit
    ? hoveredId && mode === "NEXUS_EXPLORE"
      ? "pointer"
      : isDragging
        ? "grabbing"
        : "grab"
    : "default";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        cursor,
        touchAction: canOrbit ? "pan-y" : "auto",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Canvas
        frameloop={isActive ? "always" : "never"}
        dpr={dpr}
        camera={{
          fov: isMobile ? 54 : 44,
          near: 0.1,
          far: 140,
          position: [isMobile ? -9.2 : -10.9, 2.85, isMobile ? -0.8 : -4.6],
        }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#030509", 1);
          const handleLost = (event) => {
            event.preventDefault();
            onContextLost?.();
          };
          gl.domElement.addEventListener("webglcontextlost", handleLost, false);
          onReady?.();
        }}
      >
        <MultiverseScene
          mode={mode}
          selectedId={selectedId}
          hoveredId={hoveredId}
          showVoidRupture={showVoidRupture}
          voidRuptureRef={voidRuptureRef}
          progressRef={progressRef}
          pointerRef={pointerRef}
          orbitRef={orbitRef}
          planetOrbitRef={planetOrbitRef}
          onLabelProject={onLabelProject}
          resetTick={resetTick}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          isTablet={isTablet}
          onHoverReality={onHoverReality}
          onSelectReality={(id) => {
            if (dragRef.current.moved < 8) {
              onSelectReality?.(id);
            }
          }}
          onEntrySettled={onEntrySettled}
          onApproachSettled={onApproachSettled}
          onReturnSettled={onReturnSettled}
        />
      </Canvas>
    </div>
  );
}
