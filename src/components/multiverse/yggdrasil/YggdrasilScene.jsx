"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildYggdrasilTree, buildYggdrasilStars } from "./utils/yggdrasilGeometry";
import {
  STRAND_VERT,
  STRAND_FRAG,
  YGG_NEBULA_VERT,
  YGG_NEBULA_FRAG,
  YGG_PARTICLE_VERT,
  YGG_PARTICLE_FRAG,
  YGG_STAR_VERT,
  YGG_STAR_FRAG,
} from "./materials/yggdrasilShaders";

const PALETTE = {
  deepEmerald: new THREE.Color("#135C38"),
  temporalGreen: new THREE.Color("#24B86A"),
  livingTimeline: new THREE.Color("#78F5A2"),
  divineGold: new THREE.Color("#C4A35A"),
  eternalLight: new THREE.Color("#E1FFCD"),
};

function YggNebula({ animRef }) {
  const meshRef = useRef(null);
  const { geo, mat } = useMemo(() => {
    const g = new THREE.SphereGeometry(132, 32, 24);
    const m = new THREE.ShaderMaterial({
      vertexShader: YGG_NEBULA_VERT,
      fragmentShader: YGG_NEBULA_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uEmeraldShift: { value: 0 },
      },
    });
    return { geo: g, mat: m };
  }, []);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    if (!meshRef.current?.material?.uniforms) return;
    meshRef.current.material.uniforms.uTime.value = clock.getElapsedTime();
    meshRef.current.material.uniforms.uEmeraldShift.value =
      animRef.current?.environmentTransition ?? 0;
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} renderOrder={-2} />;
}

function YggStars({ count, rMin = 66, rMax = 122, seed = 314159 }) {
  const ptsRef = useRef(null);
  const { gl } = useThree();

  const { geo, mat } = useMemo(() => {
    const d = buildYggdrasilStars(count, rMin, rMax, seed);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.positions, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(d.sizes, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(d.colors, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: YGG_STAR_VERT,
      fragmentShader: YGG_STAR_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: 1 },
      },
    });
    return { geo: g, mat: m };
  }, [count, rMin, rMax, seed]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(() => {
    if (ptsRef.current?.material?.uniforms) {
      ptsRef.current.material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    }
  });

  return <points ref={ptsRef} geometry={geo} material={mat} renderOrder={-1} />;
}

function YggParticleLayer({ data, animRef, opacityMax }) {
  const ptsRef = useRef(null);
  const { gl } = useThree();

  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(data.sizes, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(data.seeds, 1));
    const gStarts =
      data.gStarts || new Float32Array(data.sizes.length).fill(0.18);
    g.setAttribute("aGStart", new THREE.BufferAttribute(gStarts, 1));

    const m = new THREE.ShaderMaterial({
      vertexShader: YGG_PARTICLE_VERT,
      fragmentShader: YGG_PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uGrowthProgress: { value: 0 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0 },
      },
    });
    return { geo: g, mat: m };
  }, [data]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    const pts = ptsRef.current;
    if (!pts?.material?.uniforms) return;
    const s = animRef.current;
    const vis = s?.particleVisibility ?? 0;
    pts.visible = vis > 0.01;
    if (!pts.visible) return;
    const u = pts.material.uniforms;
    u.uTime.value = clock.getElapsedTime();
    u.uGrowthProgress.value = s?.treeGrowth ?? 0;
    u.uOpacity.value = vis * opacityMax;
    u.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  return <points ref={ptsRef} geometry={geo} material={mat} renderOrder={4} />;
}

function YggdrasilContent({ animRef, isMobile, reducedMotion }) {
  const { size } = useThree();
  const trunkRef = useRef(null);
  const branchRef = useRef(null);
  const fineRef = useRef(null);
  const targetRef = useRef(null);

  const tree = useMemo(() => buildYggdrasilTree(isMobile), [isMobile]);

  const { trunkMat, branchMat, fineMat, boundsCenter, halfWidth, halfHeight } = useMemo(() => {
    const makeMat = (energy, baseOp, flow) =>
      new THREE.ShaderMaterial({
        vertexShader: STRAND_VERT,
        fragmentShader: STRAND_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uGrowthProgress: { value: 0 },
          uEnergyIntensity: { value: energy },
          uFlowSpeed: { value: flow },
          uBaseOpacity: { value: baseOp },
          uDeepEmerald: { value: PALETTE.deepEmerald },
          uTemporalGreen: { value: PALETTE.temporalGreen },
          uLivingTimeline: { value: PALETTE.livingTimeline },
          uDivineGold: { value: PALETTE.divineGold },
          uEternalLight: { value: PALETTE.eternalLight },
        },
      });

    const center = new THREE.Vector3();
    const boxSize = new THREE.Vector3();
    tree.bounds.getCenter(center);
    tree.bounds.getSize(boxSize);

    return {
      trunkMat: makeMat(0.95, 0.84, 1.18),
      branchMat: makeMat(0.98, 0.78, 1.05),
      fineMat: makeMat(0.86, 0.62, 0.9),
      boundsCenter: center,
      halfWidth: boxSize.x * 0.5,
      halfHeight: boxSize.y * 0.5,
    };
  }, [tree]);

  useEffect(() => {
    return () => {
      tree.trunkGeo.dispose();
      tree.branchGeo.dispose();
      tree.fineGeo.dispose();
      trunkMat.dispose();
      branchMat.dispose();
      fineMat.dispose();
    };
  }, [tree, trunkMat, branchMat, fineMat]);

  // Responsive Box3 camera framing + smooth 3-scene formation choreography
  useFrame((state) => {
    const s = animRef.current;
    if (!s) return;

    const t = state.clock.getElapsedTime();
    const g = s.treeGrowth;
    const eMult = 0.75 + s.energyIntensity * 0.45;

    const updateMat = (mesh, baseE) => {
      if (!mesh?.material?.uniforms) return;
      const u = mesh.material.uniforms;
      u.uTime.value = reducedMotion ? 0 : t;
      u.uGrowthProgress.value = g;
      u.uEnergyIntensity.value = baseE * eMult;
    };

    updateMat(trunkRef.current, 0.95);
    updateMat(branchRef.current, 0.98);
    updateMat(fineRef.current, 0.86);

    // Compute monumental camera framing from actual tree Box3.
    // Shifts lookAt slightly downward so the complete root network clears the lower YGGDRASIL title band!
    const cam = state.camera;
    const vFov = THREE.MathUtils.degToRad(cam.fov);
    const aspect = size.width / Math.max(size.height, 1);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);

    const isNarrowPortrait = aspect < 0.7;
    const isShortLandscape = aspect > 1.8 && size.height < 540;
    const padding = isNarrowPortrait ? 1.24 : aspect < 0.85 ? 1.18 : isShortLandscape ? 1.14 : 1.08;
    const distV = (halfHeight * 1.18) / Math.tan(vFov / 2);
    const distH = halfWidth / Math.tan(hFov / 2);
    const finalDist = Math.max(distV, distH) * padding;

    const cp = s.cameraProgress;
    const yLiftOffset = isNarrowPortrait
      ? halfHeight * 0.25
      : isShortLandscape
        ? halfHeight * 0.27
        : aspect < 0.85
          ? halfHeight * 0.22
          : halfHeight * 0.24;
    let targetX = boundsCenter.x;
    let targetY = boundsCenter.y - yLiftOffset;
    let camX = 0;
    let camY = boundsCenter.y * 0.65;
    let camZ = finalDist;

    if (!reducedMotion) {
      if (cp < 0.25) {
        const k = cp / 0.25;
        targetY = THREE.MathUtils.lerp(0.6, 2.4, k);
        camX = THREE.MathUtils.lerp(-2.2, 2.0, k);
        camY = THREE.MathUtils.lerp(0.6, 2.8, k);
        camZ = THREE.MathUtils.lerp(finalDist * 0.52, finalDist * 0.62, k);
      } else if (cp < 0.72) {
        const k = (cp - 0.25) / 0.47;
        const ease = k * k * (3 - 2 * k);
        targetY = THREE.MathUtils.lerp(2.4, boundsCenter.y - yLiftOffset * 0.82, ease);
        camX = THREE.MathUtils.lerp(2.0, -1.4, ease);
        camY = THREE.MathUtils.lerp(2.8, boundsCenter.y - 0.1, ease);
        camZ = THREE.MathUtils.lerp(finalDist * 0.62, finalDist * 0.94, ease);
      } else {
        const k = (cp - 0.72) / 0.28;
        const ease = 1 - Math.pow(1 - k, 2.2);
        targetY = THREE.MathUtils.lerp(
          boundsCenter.y - yLiftOffset * 0.82,
          boundsCenter.y - yLiftOffset,
          ease
        );
        camX = THREE.MathUtils.lerp(-1.4, 0, ease);
        camY = THREE.MathUtils.lerp(boundsCenter.y - 0.1, boundsCenter.y - yLiftOffset * 0.55, ease);
        camZ = THREE.MathUtils.lerp(finalDist * 0.94, finalDist, ease);
      }
    } else {
      camZ = finalDist;
      camY = boundsCenter.y - yLiftOffset * 0.55;
    }

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, camX, 0.12);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, camY, 0.12);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, camZ, 0.12);

    if (!targetRef.current) targetRef.current = new THREE.Vector3();
    targetRef.current.set(targetX, targetY, boundsCenter.z);
    cam.lookAt(targetRef.current);
  });

  return (
    <>
      <YggNebula animRef={animRef} />
      <YggStars count={tree.starCount} rMin={72} rMax={124} seed={314159} />
      <YggStars count={tree.midStarCount} rMin={42} rMax={72} seed={812347} />

      <group>
        <mesh ref={trunkRef} geometry={tree.trunkGeo} material={trunkMat} renderOrder={2} />
        <mesh ref={branchRef} geometry={tree.branchGeo} material={branchMat} renderOrder={1} />
        <mesh ref={fineRef} geometry={tree.fineGeo} material={fineMat} renderOrder={0} />
      </group>

      <YggParticleLayer data={tree.pathParticles} animRef={animRef} opacityMax={0.78} />
      <YggParticleLayer data={tree.ambientDust} animRef={animRef} opacityMax={0.42} />
    </>
  );
}

export default function YggdrasilScene({
  animRef,
  isActive = true,
  isMobile = false,
  reducedMotion = false,
  onContextLost,
}) {
  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      dpr={isMobile ? [1, 1.25] : [1, 1.65]}
      camera={{ fov: isMobile ? 48 : 42, near: 0.2, far: 260, position: [0, 5, 44] }}
      gl={{
        antialias: !isMobile,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#030B08", 1);
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          false
        );
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <YggdrasilContent
        animRef={animRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
