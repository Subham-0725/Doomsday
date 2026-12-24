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
import { buildThreadDefs } from "../nexus/nexusResponsive";

function MultiverseScene({
  mode,
  selectedId,
  hoveredId,
  nexusLayout,
  fittedOrbitRadius,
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

  // Keep original desktop/Hero placements outside Nexus modes; use Cosmic Compass inside Nexus on compact screens.
  const useResponsivePlacement = inNexus && Boolean(nexusLayout?.isCompact);
  const activeThreadDefs = useMemo(() => {
    if (!useResponsivePlacement || !nexusLayout) return undefined;
    return buildThreadDefs(nexusLayout);
  }, [useResponsivePlacement, nexusLayout]);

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

          {EARTH_CONFIGS.map((cfg) => {
            const p = useResponsivePlacement ? nexusLayout?.placements?.[cfg.id] : null;
            return (
              <EarthPlanet
                key={cfg.id}
                config={cfg}
                sharedGeometry={sharedSphereGeometry}
                targetPosition={p ? p.position : cfg.position}
                targetRadius={p ? p.radius : cfg.radius}
                reducedMotion={reducedMotion}
                isMobile={isMobile}
                interactive={interactive}
                isHovered={hoveredId === cfg.id}
                isSelected={selectedId === cfg.id && inNexus}
                onHover={onHoverReality}
                onSelect={onSelectReality}
              />
            );
          })}

          <TimelineThreads
            progressRef={progressRef}
            threadDefs={activeThreadDefs}
            reducedMotion={reducedMotion}
            forceReveal={inNexus}
          />
          <DimensionalRift
            progressRef={progressRef}
            targetPosition={
              useResponsivePlacement
                ? nexusLayout?.placements?.["the-void"]?.position
                : undefined
            }
            targetScale={
              useResponsivePlacement
                ? nexusLayout?.placements?.["the-void"]?.riftScale ?? 1
                : 1
            }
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
            nexusLayout={nexusLayout}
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
        nexusLayout={nexusLayout}
        fittedOrbitRadius={fittedOrbitRadius}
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
  nexusLayout,
  fittedOrbitRadius,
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
  const minPhi = nexusLayout?.minPhi ?? 0.62;
  const maxPhi = nexusLayout?.maxPhi ?? 2.28;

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
        const sens = nexusLayout?.isCompact ? 0.0062 : 0.0052;
        if (e.pointerType === "touch") {
          // On touch inside NEXUS_EXPLORE, allow vertical swipes to scroll into TVA naturally
          // while horizontal drags smoothly orbit around the Cosmic Compass.
          if (Math.abs(dx) >= Math.abs(dy)) {
            orbitRef.current.targetTheta -= dx * sens;
          }
        } else {
          orbitRef.current.targetTheta -= dx * sens;
          orbitRef.current.targetPhi = THREE.MathUtils.clamp(
            orbitRef.current.targetPhi - dy * (sens * 0.8),
            minPhi,
            maxPhi
          );
        }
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
        // Allow vertical touch scroll from Chapter II Nexus down into TVA; lock only during focused planet orbit.
        touchAction: mode === "REALITY_OVERVIEW" ? "none" : mode === "NEXUS_EXPLORE" ? "pan-y" : "auto",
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
          fov: nexusLayout?.fov ?? (isMobile ? 54 : 44),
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
          nexusLayout={nexusLayout}
          fittedOrbitRadius={fittedOrbitRadius}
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
            if (dragRef.current.moved < (isMobile ? 11 : 8)) {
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
