"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { buildArchiveCurves } from "./data/temporalArchive";
import {
  ARCHIVE_CORE_VERT,
  ARCHIVE_CORE_FRAG,
  ARCHIVE_HALO_FRAG,
  ARCHIVE_PARTICLE_VERT,
  ARCHIVE_PARTICLE_FRAG,
} from "./materials/TemporalEnergyMaterial";

const CORE_COL = new THREE.Color("#FFF1C9");
const ENERGY_COL = new THREE.Color("#FFCC76");
const AMBER_COL = new THREE.Color("#D58C32");
const OUTER_COL = new THREE.Color("#A96C32");

function TimelineStrand({
  curve,
  length,
  radius,
  segments,
  radialSegments,
  isReference,
  isMajor,
  seed,
  stateRef,
  withHalo,
}) {
  const coreRef = useRef(null);
  const haloRef = useRef(null);
  const juncRef = useRef(null);

  const { coreGeo, haloGeo, coreMat, haloMat, origin } = useMemo(() => {
    const cg = new THREE.TubeGeometry(curve, segments, radius, radialSegments, false);
    const hg = withHalo
      ? new THREE.TubeGeometry(curve, Math.max(32, Math.floor(segments * 0.75)), radius * 2.55, 6, false)
      : null;

    const cm = new THREE.ShaderMaterial({
      vertexShader: ARCHIVE_CORE_VERT,
      fragmentShader: ARCHIVE_CORE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uFlowSpeed: { value: isReference ? 2.4 : isMajor ? 1.95 : 1.65 },
        uEnergyIntensity: { value: isReference ? 1.38 : isMajor ? 1.14 : 0.98 },
        uSeed: { value: seed },
        uCurveLength: { value: length },
        uFrontIntensity: { value: 0 },
        uOpacity: { value: isReference ? 1.0 : isMajor ? 0.94 : 0.86 },
        uCoreColor: { value: CORE_COL.clone() },
        uEnergyColor: { value: isReference ? ENERGY_COL.clone() : isMajor ? ENERGY_COL.clone() : AMBER_COL.clone() },
        uOuterColor: { value: OUTER_COL.clone() },
      },
    });

    const hm = withHalo
      ? new THREE.ShaderMaterial({
          vertexShader: ARCHIVE_CORE_VERT,
          fragmentShader: ARCHIVE_HALO_FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uReveal: { value: 0 },
            uFlowSpeed: { value: isReference ? 2.4 : 1.95 },
            uSeed: { value: seed },
            uCurveLength: { value: length },
            uOpacity: { value: isReference ? 0.95 : isMajor ? 0.65 : 0.42 },
            uEnergyColor: { value: isReference ? ENERGY_COL.clone() : AMBER_COL.clone() },
          },
        })
      : null;

    return {
      coreGeo: cg,
      haloGeo: hg,
      coreMat: cm,
      haloMat: hm,
      origin: curve.getPointAt(0),
    };
  }, [curve, length, radius, segments, radialSegments, isReference, isMajor, seed, withHalo]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      haloGeo?.dispose();
      coreMat.dispose();
      haloMat?.dispose();
    };
  }, [coreGeo, haloGeo, coreMat, haloMat]);

  useFrame(({ clock }) => {
    const s = stateRef.current;
    const t = clock.getElapsedTime();
    const rev = s?.reveal ?? 0;
    const front = s?.front ?? 0;

    if (coreRef.current?.material?.uniforms) {
      const u = coreRef.current.material.uniforms;
      u.uTime.value = t;
      u.uReveal.value = rev;
      u.uFrontIntensity.value = front;
    }
    if (haloRef.current?.material?.uniforms) {
      const hu = haloRef.current.material.uniforms;
      hu.uTime.value = t;
      hu.uReveal.value = rev;
    }
    if (juncRef.current) {
      const jScale = rev > 0.02 ? 1.0 + front * 0.55 : 0.001;
      juncRef.current.scale.setScalar(jScale);
      if (juncRef.current.material) {
        juncRef.current.material.opacity = rev > 0.02 ? Math.min(0.95, 0.48 + front * 0.5) : 0;
      }
    }
  });

  return (
    <group>
      <mesh ref={coreRef} geometry={coreGeo} material={coreMat} />
      {withHalo && haloGeo && haloMat && (
        <mesh ref={haloRef} geometry={haloGeo} material={haloMat} />
      )}
      {!isReference && isMajor && (
        <mesh ref={juncRef} position={[origin.x, origin.y, origin.z]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshBasicMaterial
            color="#FFF1C9"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}

// Curve-following golden energy particles rendered via one Points buffer + custom GLSL shader.
function ArchiveParticles({ curves, isMobile, reducedMotion }) {
  const ptsRef = useRef(null);
  const { gl } = useThree();
  const count = isMobile ? 36 : 96;

  const { geo, mat, meta } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const m = [];
    for (let i = 0; i < count; i++) {
      const cIdx = i % curves.length;
      const t0 = (i * 0.137) % 1;
      const speed = 0.032 + (i % 6) * 0.008;
      m.push({ cIdx, t0, speed });
      const pt = curves[cIdx].getPointAt(t0);
      positions[i * 3] = pt.x;
      positions[i * 3 + 1] = pt.y;
      positions[i * 3 + 2] = pt.z;
      sizes[i] = 1.6 + (i % 4) * 0.7;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    const sm = new THREE.ShaderMaterial({
      vertexShader: ARCHIVE_PARTICLE_VERT,
      fragmentShader: ARCHIVE_PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color("#FFCC76") },
        uOpacity: { value: 0.78 },
      },
    });
    return { geo: g, mat: sm, meta: m };
  }, [curves, count]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  const tmpVec = useRef(null);

  useFrame(({ clock }) => {
    const pts = ptsRef.current;
    if (!pts) return;
    if (pts.material?.uniforms) {
      pts.material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
      pts.material.uniforms.uOpacity.value = reducedMotion ? 0.35 : 0.76;
    }
    if (reducedMotion) return;
    if (!tmpVec.current) tmpVec.current = new THREE.Vector3();
    const t = clock.getElapsedTime();
    const attr = pts.geometry.attributes.position;
    const arr = attr.array;
    for (let i = 0; i < count; i++) {
      const item = meta[i];
      const u = (item.t0 + t * item.speed) % 1;
      curves[item.cIdx].getPointAt(u, tmpVec.current);
      arr[i * 3] = tmpVec.current.x;
      arr[i * 3 + 1] = tmpVec.current.y;
      arr[i * 3 + 2] = tmpVec.current.z;
    }
    attr.needsUpdate = true;
  });

  return <points ref={ptsRef} geometry={geo} material={mat} />;
}

function ArchiveContent({ isMobile, reducedMotion, onAnchorProject }) {
  const { camera, size } = useThree();
  const rootRef = useRef(null);
  const { majorCurves, secondaryCurves } = useMemo(
    () => buildArchiveCurves(isMobile),
    [isMobile]
  );

  const strandStatesRef = useRef(null);
  const allIds = useMemo(
    () => [...majorCurves.map((m) => m.id), ...secondaryCurves.map((s) => s.id)],
    [majorCurves, secondaryCurves]
  );

  // Lazily create mutable GSAP state objects without touching refs during render.
  const majorStateRefs = useMemo(
    () => majorCurves.map(() => ({ current: { reveal: 0, front: 0 } })),
    [majorCurves]
  );
  const secStateRefs = useMemo(
    () => secondaryCurves.map(() => ({ current: { reveal: 0, front: 0 } })),
    [secondaryCurves]
  );

  // Master coordinated GSAP entrance timeline synchronized across reference -> major -> secondary.
  useEffect(() => {
    strandStatesRef.current = allIds;
    if (reducedMotion) {
      majorStateRefs.forEach((r) => {
        r.current.reveal = 1;
        r.current.front = 0;
      });
      secStateRefs.forEach((r) => {
        r.current.reveal = 1;
        r.current.front = 0;
      });
      return;
    }

    const tl = gsap.timeline();
    majorCurves.forEach((m, i) => {
      const target = majorStateRefs[i].current;
      target.reveal = 0;
      target.front = 0;
      tl.to(
        target,
        { reveal: 1, duration: m.revealDuration, ease: "power2.inOut" },
        m.revealStart
      )
        .to(target, { front: 1, duration: 0.25, ease: "power2.out" }, m.revealStart)
        .to(
          target,
          { front: 0, duration: 0.35, ease: "power2.in" },
          m.revealStart + m.revealDuration - 0.15
        );
    });

    secondaryCurves.forEach((s, i) => {
      const target = secStateRefs[i].current;
      target.reveal = 0;
      target.front = 0;
      tl.to(target, { reveal: 1, duration: 0.62, ease: "power2.out" }, s.delay)
        .to(target, { front: 0.75, duration: 0.18 }, s.delay)
        .to(target, { front: 0, duration: 0.25 }, s.delay + 0.45);
    });

    return () => {
      tl.kill();
    };
  }, [allIds, majorCurves, secondaryCurves, majorStateRefs, secStateRefs, reducedMotion]);

  // Automatic responsive camera fit so the entire network fills its container cleanly across ratios.
  useEffect(() => {
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const aspect = size.width / Math.max(size.height, 1);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const fitW = (isMobile ? 13.0 : 13.8) / Math.tan(hFov / 2);
    const fitH = (isMobile ? 4.65 : 5.65) / Math.tan(vFov / 2);
    const dist = Math.max(fitW, fitH) * (isMobile ? 0.98 : 1.02);
    camera.position.set(0, isMobile ? 0.25 : 0.4, dist);
    camera.lookAt(0, 0.15, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, isMobile]);

  const projVec = useRef(null);
  const allCurveObjs = useMemo(() => majorCurves.map((m) => m.curve), [majorCurves]);

  // Ambient camera drift (tiny ±1.2° over 20s) + ref-only HTML anchor projection.
  useFrame((state) => {
    const cam = state.camera;
    const t = state.clock.getElapsedTime();
    if (!reducedMotion && !isMobile) {
      const vFov = THREE.MathUtils.degToRad(cam.fov);
      const aspect = size.width / Math.max(size.height, 1);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const baseDist = Math.max(13.8 / Math.tan(hFov / 2), 5.4 / Math.tan(vFov / 2)) * 1.02;
      cam.position.x = Math.sin(t * 0.28) * 0.48;
      cam.position.y = 0.4 + Math.cos(t * 0.22) * 0.24;
      cam.position.z = baseDist;
      cam.lookAt(0, 0.15, 0);
    }

    if (onAnchorProject && rootRef.current) {
      if (!projVec.current) projVec.current = new THREE.Vector3();
      majorCurves.forEach((m, i) => {
        if (majorStateRefs[i].current.reveal < 0.55) {
          onAnchorProject(m.id, 0, 0, false);
          return;
        }
        m.curve.getPointAt(m.labelT, projVec.current);
        projVec.current.project(cam);
        const sx = (projVec.current.x * 0.5 + 0.5) * size.width;
        const sy = (-projVec.current.y * 0.5 + 0.5) * size.height;
        onAnchorProject(m.id, sx, sy, true);
      });
    }
  });

  return (
    <group ref={rootRef}>
      {/* Major reality timelines (Earth-616 reference + 828, 10005, 838) */}
      {majorCurves.map((m, i) => (
        <TimelineStrand
          key={m.id}
          curve={m.curve}
          length={m.length}
          radius={m.isReference ? 0.085 : 0.054}
          segments={isMobile ? 64 : m.isReference ? 120 : 84}
          radialSegments={isMobile ? 6 : 8}
          isReference={m.isReference}
          isMajor
          seed={m.seed}
          stateRef={majorStateRefs[i]}
          withHalo={!isMobile}
        />
      ))}

      {/* Deterministic unnamed secondary timelines */}
      {secondaryCurves.map((s, i) => (
        <TimelineStrand
          key={s.id}
          curve={s.curve}
          length={s.length}
          radius={s.r * 2.15}
          segments={isMobile ? 32 : 48}
          radialSegments={6}
          isReference={false}
          isMajor={false}
          seed={s.seed}
          stateRef={secStateRefs[i]}
          withHalo={!isMobile}
        />
      ))}

      <ArchiveParticles
        curves={allCurveObjs}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

export default function TemporalArchiveScene({
  isMobile = false,
  reducedMotion = false,
  onAnchorProject,
}) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.65]}
      camera={{ fov: isMobile ? 46 : 38, near: 0.1, far: 120, position: [0, 0.4, 24] }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor("#0B0906", 0);
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <ArchiveContent
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onAnchorProject={onAnchorProject}
      />
    </Canvas>
  );
}
