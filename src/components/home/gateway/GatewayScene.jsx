"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  PORTAL_RING_VERT,
  PORTAL_RING_FRAG,
  PORTAL_CORE_VERT,
  PORTAL_CORE_FRAG,
  GATEWAY_PARTICLE_VERT,
  GATEWAY_PARTICLE_FRAG,
} from "./gatewayShaders";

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

function buildShardGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 0);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.set(v.x * 0.72, v.y * 1.38, v.z * 0.24);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function buildShardData(count, seed = 6042) {
  const rng = mulberry32(seed);
  const items = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const rad = 2.6 + rng() * 3.1;
    const z = -1.8 + rng() * 3.8;
    const scale = 0.08 + Math.pow(rng(), 1.8) * 0.24;
    const rotAxis = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
    const baseQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI)
    );
    items.push({ angle, rad, z, scale, rotAxis, baseQuat, spinSpeed: (rng() - 0.5) * 0.45, phase: rng() * Math.PI * 2 });
  }
  return items;
}

function buildParticleData(count, seed = 7081) {
  const rng = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const angles = new Float32Array(count);
  const radii = new Float32Array(count);
  const depths = new Float32Array(count);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    angles[i] = rng() * Math.PI * 2;
    radii[i] = 1.6 + rng() * 4.4;
    depths[i] = -2.4 + rng() * 4.2;
    sizes[i] = 0.9 + Math.pow(rng(), 2.0) * 2.2;
    seeds[i] = rng();
  }

  return { positions, angles, radii, depths, sizes, seeds };
}

function GatewayContent({ animRef, isMobile, reducedMotion }) {
  const { size, gl, scene, camera } = useThree();
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const coreRef = useRef(null);
  const shardRef = useRef(null);
  const ptsRef = useRef(null);
  const scratchRef = useRef(null);

  const shardCount = isMobile ? 18 : 38;
  const particleCount = isMobile ? 160 : 420;

  const {
    outerRingGeo,
    innerRingGeo,
    coreGeo,
    shardGeo,
    shardMat,
    outerRingMat,
    innerRingMat,
    coreMat,
    ptsGeo,
    ptsMat,
    shards,
  } = useMemo(() => {
    const oGeo = new THREE.TorusGeometry(2.15, 0.24, 24, 72);
    const iGeo = new THREE.TorusGeometry(1.78, 0.08, 16, 64);
    const cGeo = new THREE.CircleGeometry(1.92, 64);
    const sGeo = buildShardGeometry();

    const sMat = new THREE.MeshStandardMaterial({
      color: "#11101d",
      roughness: 0.34,
      metalness: 0.72,
      emissive: new THREE.Color("#4f3d96"),
      emissiveIntensity: 0.28,
    });

    const oMat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_RING_VERT,
      fragmentShader: PORTAL_RING_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBreach: { value: 0 },
        uOpacity: { value: 0 },
        uActivate: { value: 0 },
      },
    });

    const iMat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_RING_VERT,
      fragmentShader: PORTAL_RING_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBreach: { value: 0 },
        uOpacity: { value: 0 },
        uActivate: { value: 0 },
      },
    });

    const cMat = new THREE.ShaderMaterial({
      vertexShader: PORTAL_CORE_VERT,
      fragmentShader: PORTAL_CORE_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uActivate: { value: 0 },
      },
    });

    const pData = buildParticleData(particleCount);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pData.positions, 3));
    pGeo.setAttribute("aAngle", new THREE.BufferAttribute(pData.angles, 1));
    pGeo.setAttribute("aRadius", new THREE.BufferAttribute(pData.radii, 1));
    pGeo.setAttribute("aDepth", new THREE.BufferAttribute(pData.depths, 1));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(pData.sizes, 1));
    pGeo.setAttribute("aSeed", new THREE.BufferAttribute(pData.seeds, 1));

    const pMat = new THREE.ShaderMaterial({
      vertexShader: GATEWAY_PARTICLE_VERT,
      fragmentShader: GATEWAY_PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBreach: { value: 0 },
        uActivate: { value: 0 },
        uPixelRatio: { value: 1 },
      },
    });

    return {
      outerRingGeo: oGeo,
      innerRingGeo: iGeo,
      coreGeo: cGeo,
      shardGeo: sGeo,
      shardMat: sMat,
      outerRingMat: oMat,
      innerRingMat: iMat,
      coreMat: cMat,
      ptsGeo: pGeo,
      ptsMat: pMat,
      shards: buildShardData(shardCount),
    };
  }, [shardCount, particleCount]);

  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      // Safe no-op if context temporarily unavailable
    }
    return () => {
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      coreGeo.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      outerRingMat.dispose();
      innerRingMat.dispose();
      coreMat.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
    };
  }, [
    gl,
    scene,
    camera,
    outerRingGeo,
    innerRingGeo,
    coreGeo,
    shardGeo,
    shardMat,
    outerRingMat,
    innerRingMat,
    coreMat,
    ptsGeo,
    ptsMat,
  ]);

  useFrame((state) => {
    const s = animRef.current;
    if (!s) return;

    const t = reducedMotion ? 0 : state.clock.getElapsedTime();
    const breach = s.breach ?? 0.5;
    const act = s.activate ?? 0;
    const aspect = size.width / Math.max(size.height, 1);

    // Tall organic vertical ellipse ratio matching a dimensional breach
    const rx = (0.72 + breach * 0.28) * (1 + act * 2.2);
    const ry = (1.12 + breach * 0.28) * (1 + act * 1.9);

    if (outerRingRef.current?.material?.uniforms) {
      outerRingRef.current.scale.set(rx, ry, 1);
      const u = outerRingRef.current.material.uniforms;
      u.uTime.value = t;
      u.uBreach.value = breach;
      u.uOpacity.value = Math.min(1, 0.25 + breach * 0.78);
      u.uActivate.value = act;
    }

    if (innerRingRef.current?.material?.uniforms) {
      innerRingRef.current.scale.set(rx * 1.03, ry * 0.99, 1);
      const u = innerRingRef.current.material.uniforms;
      u.uTime.value = -t * 1.3;
      u.uBreach.value = breach;
      u.uOpacity.value = Math.min(1, 0.18 + breach * 0.8);
      u.uActivate.value = act;
    }

    if (coreRef.current?.material?.uniforms) {
      coreRef.current.scale.set(rx, ry, 1);
      const u = coreRef.current.material.uniforms;
      u.uTime.value = t;
      u.uOpacity.value = Math.min(1, 0.2 + breach * 0.82);
      u.uActivate.value = act;
    }

    if (ptsRef.current?.material?.uniforms) {
      const u = ptsRef.current.material.uniforms;
      u.uTime.value = t;
      u.uBreach.value = breach;
      u.uActivate.value = act;
      u.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    }

    if (shardRef.current) {
      if (!scratchRef.current) {
        scratchRef.current = { dummy: new THREE.Object3D(), qDelta: new THREE.Quaternion() };
      }
      const { dummy, qDelta } = scratchRef.current;
      for (let i = 0; i < shards.length; i++) {
        const sh = shards[i];
        const spread = sh.rad * (0.76 + breach * 0.34 + act * 1.15);
        dummy.position.set(
          Math.cos(sh.angle) * spread * 0.92,
          Math.sin(sh.angle) * spread * 1.05 + Math.sin(t * 0.5 + sh.phase) * 0.14,
          sh.z + act * 2.2
        );
        dummy.scale.setScalar(sh.scale * (0.5 + breach * 0.65));
        qDelta.setFromAxisAngle(sh.rotAxis, t * sh.spinSpeed + act * 1.8);
        dummy.quaternion.copy(sh.baseQuat).multiply(qDelta);
        dummy.updateMatrix();
        shardRef.current.setMatrixAt(i, dummy.matrix);
      }
      shardRef.current.instanceMatrix.needsUpdate = true;
    }

    // Subtle deterministic camera push forward on scroll + dramatic entry zoom on activation
    const baseZ = aspect < 0.85 ? 10.6 : 8.4;
    const targetZ = baseZ - breach * 1.15 - act * 5.2;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.12);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.28} color="#28224a" />
      <pointLight position={[0, 0, 2.2]} color="#7964C5" intensity={6.5} distance={18} />
      <pointLight position={[0, 0, -1.2]} color="#32B8A5" intensity={5.2} distance={16} />

      <mesh ref={coreRef} geometry={coreGeo} material={coreMat} position={[0, 0, -0.25]} />
      <mesh ref={outerRingRef} geometry={outerRingGeo} material={outerRingMat} />
      <mesh ref={innerRingRef} geometry={innerRingGeo} material={innerRingMat} position={[0, 0, 0.12]} />

      <instancedMesh ref={shardRef} args={[shardGeo, shardMat, shardCount]} frustumCulled={false} />
      <points ref={ptsRef} geometry={ptsGeo} material={ptsMat} />
    </>
  );
}

export default function GatewayScene({
  animRef,
  isActive = true,
  isMobile = false,
  reducedMotion = false,
  onContextLost,
}) {
  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      dpr={isMobile ? [1, 1.15] : [1, 1.35]}
      camera={{ fov: isMobile ? 48 : 42, near: 0.1, far: 80, position: [0, 0, 8.8] }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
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
      <GatewayContent
        animRef={animRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
