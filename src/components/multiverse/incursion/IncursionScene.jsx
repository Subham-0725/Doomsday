"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  PLANET_RADIUS,
  CLOUD_RADIUS,
  ATMO_RADIUS,
  START_HALF_SEP,
  ATMO_CONTACT_HALF_SEP,
  SOLID_CONTACT_HALF_SEP,
  QUALITY_BUDGETS,
  buildRockGeometries,
  buildSurfaceFragmentData,
  buildForegroundRemainsData,
  buildPlasmaEjectionCurves,
  buildBlastParticleData,
  buildStarLayerData,
} from "./utils/cosmicBlastGeometry";
import {
  NEBULA_VERT,
  NEBULA_FRAG,
  STAR_VERT,
  STAR_FRAG,
  COLLISION_EARTH_VERT,
  COLLISION_EARTH_FRAG,
  COLLISION_CLOUD_VERT,
  COLLISION_CLOUD_FRAG,
  COLLISION_ATMO_VERT,
  COLLISION_ATMO_FRAG,
  MOLTEN_FRAGMENT_VERT,
  MOLTEN_FRAGMENT_FRAG,
  CONTACT_ENERGY_VERT,
  CONTACT_ENERGY_FRAG,
  VOLUMETRIC_BLAST_VERT,
  VOLUMETRIC_BLAST_FRAG,
  PLASMA_EJECTION_VERT,
  PLASMA_EJECTION_FRAG,
  SHOCKWAVE_VERT,
  SHOCKWAVE_FRAG,
  BLAST_PARTICLE_VERT,
  BLAST_PARTICLE_FRAG,
} from "./materials/cosmicBlastShaders";

const SUN_A = new THREE.Vector3(-0.66, 0.36, 0.66).normalize();
const SUN_B = new THREE.Vector3(0.64, 0.28, 0.71).normalize();

const REALITY_A = {
  seed: 2.3,
  tilt: [0.14, 0.35, 0.18],
  rotSpeed: 0.26,
  cloudOffset: 0.4,
  sunDir: SUN_A,
  oceanDeep: "#0A2547",
  oceanShallow: "#1C629C",
  landColor: "#3D6C4F",
  landHighColor: "#A08D6A",
  atmosphereColor: "#376CA5",
  cloudTint: "#EDF2F7",
  cloudOpacity: 0.45,
  cloudCoverage: 0.54,
  cityColor: "#F2C474",
  exposure: 1.24,
};

const REALITY_B = {
  seed: 13.7,
  tilt: [-0.12, -0.85, -0.15],
  rotSpeed: -0.22,
  cloudOffset: -0.5,
  sunDir: SUN_B,
  oceanDeep: "#0E2A4A",
  oceanShallow: "#226E92",
  landColor: "#425F62",
  landHighColor: "#8A8396",
  atmosphereColor: "#6EA8DC",
  cloudTint: "#E4E8F2",
  cloudOpacity: 0.41,
  cloudCoverage: 0.49,
  cityColor: "#EBC37E",
  exposure: 1.18,
};

const BLAST_ORIGIN = new THREE.Vector3(0, 0, 0);

function ProceduralNebula() {
  const meshRef = useRef(null);
  const { geo, mat } = useMemo(() => {
    const g = new THREE.SphereGeometry(118, 32, 24);
    const m = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERT,
      fragmentShader: NEBULA_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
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
    if (meshRef.current?.material?.uniforms) {
      meshRef.current.material.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} renderOrder={-2} />;
}

function StarLayer({ count, rMin, rMax, sizeMin, sizeMax, seed }) {
  const ptsRef = useRef(null);
  const { gl } = useThree();

  const { geo, mat } = useMemo(() => {
    const d = buildStarLayerData(count, { rMin, rMax, sizeMin, sizeMax, seed });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.positions, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(d.sizes, 1));
    g.setAttribute("aBrightness", new THREE.BufferAttribute(d.brightness, 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(d.seeds, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(d.colors, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: 1 },
        uTime: { value: 0 },
      },
    });
    return { geo: g, mat: m };
  }, [count, rMin, rMax, sizeMin, sizeMax, seed]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    if (ptsRef.current?.material?.uniforms) {
      ptsRef.current.material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
      ptsRef.current.material.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return <points ref={ptsRef} geometry={geo} material={mat} renderOrder={-1} />;
}

function CollidingEarth({ cfg, sharedSphere, sharedAtmoSphere, side, animRef, isMobile }) {
  const groupRef = useRef(null);
  const surfRef = useRef(null);
  const cloudRef = useRef(null);
  const atmoRef = useRef(null);
  const scratchRef = useRef(null);

  const { surfMat, cloudMat, atmoMat } = useMemo(() => {
    const impactLocal = new THREE.Vector3(-side, 0, 0);

    const sMat = new THREE.ShaderMaterial({
      vertexShader: COLLISION_EARTH_VERT,
      fragmentShader: COLLISION_EARTH_FRAG,
      uniforms: {
        uSunDir: { value: cfg.sunDir },
        uOceanDeep: { value: new THREE.Color(cfg.oceanDeep) },
        uOceanShallow: { value: new THREE.Color(cfg.oceanShallow) },
        uLandColor: { value: new THREE.Color(cfg.landColor) },
        uLandHighColor: { value: new THREE.Color(cfg.landHighColor) },
        uAtmosphereColor: { value: new THREE.Color(cfg.atmosphereColor) },
        uCityColor: { value: new THREE.Color(cfg.cityColor) },
        uImpactLocalDir: { value: impactLocal.clone() },
        uBlastOrigin: { value: BLAST_ORIGIN },
        uSeed: { value: cfg.seed },
        uExposure: { value: cfg.exposure },
        uCloudCoverage: { value: cfg.cloudCoverage },
        uCloudTime: { value: 0 },
        uTime: { value: 0 },
        uSurfaceCompression: { value: 0 },
        uDamageAngularRadius: { value: 1.05 },
        uSurfaceDamage: { value: 0 },
        uImpactLightIntensity: { value: 0 },
        uBlastRadius: { value: 0 },
        uPlanetDestruction: { value: 0 },
      },
    });

    const cMat = new THREE.ShaderMaterial({
      vertexShader: COLLISION_CLOUD_VERT,
      fragmentShader: COLLISION_CLOUD_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: cfg.sunDir },
        uCloudTint: { value: new THREE.Color(cfg.cloudTint) },
        uImpactLocalDir: { value: impactLocal.clone() },
        uBlastOrigin: { value: BLAST_ORIGIN },
        uSeed: { value: cfg.seed },
        uOpacity: { value: isMobile ? cfg.cloudOpacity * 0.8 : cfg.cloudOpacity },
        uCoverage: { value: cfg.cloudCoverage },
        uTime: { value: 0 },
        uCloudDisruption: { value: 0 },
        uBlastRadius: { value: 0 },
        uPlanetDestruction: { value: 0 },
      },
    });

    const aMat = new THREE.ShaderMaterial({
      vertexShader: COLLISION_ATMO_VERT,
      fragmentShader: COLLISION_ATMO_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uSunDir: { value: cfg.sunDir },
        uColor: { value: new THREE.Color(cfg.atmosphereColor) },
        uImpactLocalDir: { value: impactLocal.clone() },
        uIntensity: { value: isMobile ? 0.65 : 0.82 },
        uThermalIntensity: { value: 0 },
        uAtmosphereCompression: { value: 0 },
        uAtmosphereDisruption: { value: 0 },
      },
    });

    return { surfMat: sMat, cloudMat: cMat, atmoMat: aMat };
  }, [cfg, side, isMobile]);

  useEffect(() => {
    return () => {
      surfMat.dispose();
      cloudMat.dispose();
      atmoMat.dispose();
    };
  }, [surfMat, cloudMat, atmoMat]);

  useFrame(({ clock }) => {
    const s = animRef.current;
    if (!s || !groupRef.current) return;

    if (!scratchRef.current) {
      scratchRef.current = { localImpact: new THREE.Vector3() };
    }
    const sc = scratchRef.current;

    let halfSep = START_HALF_SEP;
    if (s.convergence <= 0.72) {
      const t = s.convergence / 0.72;
      const accel = t * t * (1.25 - 0.25 * t);
      halfSep = THREE.MathUtils.lerp(START_HALF_SEP, ATMO_CONTACT_HALF_SEP, accel);
    } else {
      const t = (s.convergence - 0.72) / 0.28;
      halfSep = THREE.MathUtils.lerp(ATMO_CONTACT_HALF_SEP, SOLID_CONTACT_HALF_SEP, t);
    }

    const fullyConsumed = s.planetDestruction > 0.98;
    groupRef.current.visible = !fullyConsumed;
    if (fullyConsumed) return;

    groupRef.current.position.set(
      side * halfSep,
      side < 0 ? (1 - s.convergence) * 0.35 : -(1 - s.convergence) * 0.35,
      side < 0 ? -(1 - s.convergence) * 0.65 : (1 - s.convergence) * 0.65
    );

    const rotY = cfg.rotSpeed * Math.min(1, s.convergence * 1.1);
    const t = clock.getElapsedTime();

    sc.localImpact.set(-side, 0, 0);
    sc.localImpact.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -rotY);

    if (surfRef.current?.material?.uniforms) {
      surfRef.current.rotation.y = rotY;
      const u = surfRef.current.material.uniforms;
      u.uTime.value = t;
      u.uCloudTime.value = t * 0.55;
      u.uImpactLocalDir.value.copy(sc.localImpact);
      u.uSurfaceCompression.value = s.surfaceCompression;
      u.uSurfaceDamage.value = s.surfaceDamage;
      u.uImpactLightIntensity.value = s.impactLightIntensity;
      u.uBlastRadius.value = s.blastRadius;
      u.uPlanetDestruction.value = s.planetDestruction;
    }

    if (cloudRef.current?.material?.uniforms) {
      cloudRef.current.rotation.y = rotY * 1.25 + cfg.cloudOffset;
      const u = cloudRef.current.material.uniforms;
      u.uTime.value = t * 0.65;
      u.uImpactLocalDir.value.copy(sc.localImpact);
      u.uCloudDisruption.value = s.cloudDisruption;
      u.uBlastRadius.value = s.blastRadius;
      u.uPlanetDestruction.value = s.planetDestruction;
    }

    if (atmoRef.current?.material?.uniforms) {
      const u = atmoRef.current.material.uniforms;
      u.uImpactLocalDir.value.copy(sc.localImpact);
      u.uAtmosphereCompression.value = s.atmosphereCompression;
      u.uThermalIntensity.value = Math.min(1, s.atmosphereCompression * 0.72 + s.energyAccumulation * 0.65);
      u.uAtmosphereDisruption.value = s.planetDestruction * 0.85 + s.cloudDisruption * 0.3;
    }
  });

  return (
    <group ref={groupRef} rotation={cfg.tilt}>
      <mesh ref={surfRef} geometry={sharedSphere} material={surfMat} scale={PLANET_RADIUS} />
      <mesh ref={cloudRef} geometry={sharedSphere} material={cloudMat} scale={CLOUD_RADIUS} />
      <mesh ref={atmoRef} geometry={sharedAtmoSphere} material={atmoMat} scale={ATMO_RADIUS} />
    </group>
  );
}

function SurfaceDebrisPool({ animRef, rockGeos, isMobile }) {
  const budget = isMobile ? QUALITY_BUDGETS.mobile : QUALITY_BUDGETS.desktop;
  const rockMeshRefs = useRef([]);
  const moltenMeshRefs = useRef([]);
  const fgMeshRefs = useRef([]);
  const scratchRef = useRef(null);
  const lastMotionRef = useRef({ fr: -1, de: -1 });

  const { rockGroups, moltenGroups, fgGroups, rockMat, moltenMat } = useMemo(() => {
    const medium = buildSurfaceFragmentData(budget.rockChunks, {
      sizeMin: 0.022,
      sizeMax: 0.052,
      seed: 3101,
      capAngle: 1.05,
      variantCount: 8,
    });
    const small = buildSurfaceFragmentData(budget.smallFragments, {
      sizeMin: 0.006,
      sizeMax: 0.022,
      seed: 4209,
      capAngle: 1.3,
      variantCount: 8,
    });
    const molten = buildSurfaceFragmentData(budget.moltenFragments, {
      sizeMin: 0.009,
      sizeMax: 0.03,
      seed: 5307,
      capAngle: 1.18,
      variantCount: 8,
    });
    const fg = buildForegroundRemainsData(budget.foregroundRemains, 99817);

    const rGroups = Array.from({ length: 8 }, () => []);
    [...medium, ...small].forEach((it) => rGroups[it.variantIdx].push(it));

    const mGroups = Array.from({ length: 8 }, () => []);
    molten.forEach((it) => mGroups[it.variantIdx].push(it));

    const fGroups = Array.from({ length: 8 }, () => []);
    fg.forEach((it) => fGroups[it.variantIdx].push(it));

    const rMat = new THREE.MeshStandardMaterial({
      color: "#493027",
      roughness: 0.92,
      metalness: 0.03,
      emissive: new THREE.Color("#A52B38"),
      emissiveIntensity: 0.08,
    });

    const mMat = new THREE.ShaderMaterial({
      vertexShader: MOLTEN_FRAGMENT_VERT,
      fragmentShader: MOLTEN_FRAGMENT_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uHeat: { value: 0.85 },
        uCooling: { value: 0 },
        uEmissionIntensity: { value: 2.0 },
        uVeinWidth: { value: 0.045 },
        uNoiseScale: { value: 2.35 },
        uRockColor: { value: new THREE.Color("#493027") },
        uMagmaColor: { value: new THREE.Color("#F45D22") },
        uHotColor: { value: new THREE.Color("#FFB347") },
        uSunDir: { value: new THREE.Vector3(0.4, 0.6, 0.8).normalize() },
      },
    });

    return {
      rockGroups: rGroups,
      moltenGroups: mGroups,
      fgGroups: fGroups,
      rockMat: rMat,
      moltenMat: mMat,
    };
  }, [budget]);

  useEffect(() => {
    return () => {
      rockMat.dispose();
      moltenMat.dispose();
    };
  }, [rockMat, moltenMat]);

  const updateGroup = (mesh, items, s, sc) => {
    if (!mesh || items.length === 0) return;
    const active = s.fragmentRelease > 0.005 || s.debrisExpansion > 0.005;
    mesh.visible = active;
    if (!active) return;

    const { dummy, qDelta } = sc;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const preT = THREE.MathUtils.clamp(
        (s.fragmentRelease - it.releaseDelay * 0.65) / Math.max(1 - it.releaseDelay * 0.65, 0.05),
        0,
        1
      );
      const preEase = preT * preT * (3 - 2 * preT);
      const blastEase = 1 - Math.pow(1 - s.debrisExpansion, 2.2);

      if (preEase <= 0.001 && blastEase <= 0.001) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      dummy.position.set(
        it.origin.x + it.preBlastDir.x * (it.preBlastDist * preEase) + it.blastDir.x * (it.blastDist * blastEase),
        it.origin.y + it.preBlastDir.y * (it.preBlastDist * preEase) + it.blastDir.y * (it.blastDist * blastEase),
        it.origin.z + it.preBlastDir.z * (it.preBlastDist * preEase) + it.blastDir.z * (it.blastDist * blastEase)
      );

      const pop = THREE.MathUtils.smoothstep(Math.max(preEase, blastEase), 0, 0.12);
      dummy.scale.set(
        it.scale * it.scaleAniso.x * pop,
        it.scale * it.scaleAniso.y * pop,
        it.scale * it.scaleAniso.z * pop
      );

      qDelta.setFromAxisAngle(it.rotAxis, it.rotAmount * (preEase * 0.65 + blastEase * 1.45));
      dummy.quaternion.copy(it.initialQuat).multiply(qDelta);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  useFrame(({ clock }) => {
    const s = animRef.current;
    if (!s) return;

    if (!scratchRef.current) {
      scratchRef.current = {
        dummy: new THREE.Object3D(),
        qDelta: new THREE.Quaternion(),
      };
    }
    const sc = scratchRef.current;
    const last = lastMotionRef.current;
    const motionChanged =
      Math.abs(s.fragmentRelease - last.fr) > 0.0001 ||
      Math.abs(s.debrisExpansion - last.de) > 0.0001;

    if (motionChanged) {
      last.fr = s.fragmentRelease;
      last.de = s.debrisExpansion;

      for (let i = 0; i < 8; i++) {
        updateGroup(rockMeshRefs.current[i], rockGroups[i], s, sc);
        updateGroup(moltenMeshRefs.current[i], moltenGroups[i], s, sc);

        const fgMesh = fgMeshRefs.current[i];
        const fgItems = fgGroups[i];
        if (fgMesh && fgItems.length > 0) {
          fgMesh.visible = s.debrisExpansion > 0.05;
          if (fgMesh.visible) {
            const ease = 1 - Math.pow(1 - s.debrisExpansion, 2.0);
            const { dummy, qDelta } = sc;
            for (let j = 0; j < fgItems.length; j++) {
              const it = fgItems[j];
              dummy.position.set(
                it.origin.x + it.blastDir.x * (it.blastDist * ease),
                it.origin.y + it.blastDir.y * (it.blastDist * ease),
                it.origin.z + it.blastDir.z * (it.blastDist * ease)
              );
              const pop = THREE.MathUtils.smoothstep(s.debrisExpansion, 0.05, 0.25);
              dummy.scale.set(
                it.scale * it.scaleAniso.x * pop,
                it.scale * it.scaleAniso.y * pop,
                it.scale * it.scaleAniso.z * pop
              );
              qDelta.setFromAxisAngle(it.rotAxis, it.rotAmount * ease);
              dummy.quaternion.copy(it.initialQuat).multiply(qDelta);
              dummy.updateMatrix();
              fgMesh.setMatrixAt(j, dummy.matrix);
            }
            fgMesh.instanceMatrix.needsUpdate = true;
          }
        }
      }
    }

    const rFirst = rockMeshRefs.current[0];
    if (rFirst?.material) {
      rFirst.material.emissiveIntensity =
        (0.06 + s.energyAccumulation * 0.25 + s.blastDensity * 0.35) * (1 - s.cooling * 0.88);
    }

    const mFirst = moltenMeshRefs.current[0];
    if (mFirst?.material?.uniforms) {
      const u = mFirst.material.uniforms;
      u.uTime.value = clock.getElapsedTime();
      u.uHeat.value = 0.6 + s.energyAccumulation * 0.4 + s.blastDensity * 0.65;
      u.uCooling.value = s.cooling;
    }
  });

  return (
    <group>
      {rockGroups.map((items, idx) =>
        items.length > 0 ? (
          <instancedMesh
            key={`rock-${idx}`}
            ref={(el) => {
              rockMeshRefs.current[idx] = el;
            }}
            args={[rockGeos[idx], rockMat, items.length]}
            visible={false}
            frustumCulled={false}
          />
        ) : null
      )}
      {moltenGroups.map((items, idx) =>
        items.length > 0 ? (
          <instancedMesh
            key={`molten-${idx}`}
            ref={(el) => {
              moltenMeshRefs.current[idx] = el;
            }}
            args={[rockGeos[idx], moltenMat, items.length]}
            visible={false}
            frustumCulled={false}
          />
        ) : null
      )}
      {fgGroups.map((items, idx) =>
        items.length > 0 ? (
          <instancedMesh
            key={`fg-${idx}`}
            ref={(el) => {
              fgMeshRefs.current[idx] = el;
            }}
            args={[rockGeos[idx], moltenMat, items.length]}
            visible={false}
            frustumCulled={false}
          />
        ) : null
      )}
    </group>
  );
}

function PlasmaEjectionArc({ spec, animRef }) {
  const meshRef = useRef(null);
  const { geo, mat } = useMemo(() => {
    const g = new THREE.TubeGeometry(spec.curve, 28, spec.radius, 6, false);
    const m = new THREE.ShaderMaterial({
      vertexShader: PLASMA_EJECTION_VERT,
      fragmentShader: PLASMA_EJECTION_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uOpacity: { value: 0 },
        uSeed: { value: spec.seed },
      },
    });
    return { geo: g, mat: m };
  }, [spec]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh?.material?.uniforms) return;
    const s = animRef.current;
    if (!s) return;
    const localP = THREE.MathUtils.clamp((s.blastProgress - spec.delay) / Math.max(0.7 - spec.delay, 0.05), 0, 1);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(s.blastProgress, 0.45, 0.95);
    const vis = localP > 0.01 && fadeOut > 0.01;
    mesh.visible = vis;
    if (!vis) return;

    const u = mesh.material.uniforms;
    u.uTime.value = clock.getElapsedTime();
    u.uReveal.value = Math.min(1, localP * 1.15);
    u.uOpacity.value = Math.sin(localP * Math.PI * 0.85) * 0.72 * fadeOut;
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} visible={false} renderOrder={4} />;
}

function ContactEnergyVolume({ animRef }) {
  const meshRef = useRef(null);
  const { geo, mat } = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const m = new THREE.ShaderMaterial({
      vertexShader: CONTACT_ENERGY_VERT,
      fragmentShader: CONTACT_ENERGY_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAccumulation: { value: 0 },
        uEnergyIntensity: { value: 1.0 },
        uTurbulence: { value: 0.4 },
        uCoreColor: { value: new THREE.Color("#FFF1D6") },
        uThermalColor: { value: new THREE.Color("#F45D22") },
        uTemporalColor: { value: new THREE.Color("#8055BD") },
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
    const mesh = meshRef.current;
    if (!mesh?.material?.uniforms) return;
    const s = animRef.current;
    if (!s) return;

    const fadeOut = 1 - THREE.MathUtils.smoothstep(s.blastProgress, 0.08, 0.42);
    const vis = s.energyAccumulation > 0.008 && fadeOut > 0.01;
    mesh.visible = vis;
    if (!vis) return;

    const rx = 0.42 + s.energyAccumulation * 1.48;
    const ry = 0.72 + s.energyAccumulation * 2.9;
    const rz = 0.72 + s.energyAccumulation * 2.7;
    mesh.scale.set(rx, ry, rz);

    const u = mesh.material.uniforms;
    u.uTime.value = clock.getElapsedTime();
    u.uAccumulation.value = s.energyAccumulation * fadeOut;
    u.uTurbulence.value = 0.35 + s.energyAccumulation * 1.15;
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} visible={false} />;
}

function VolumetricCosmicBlast({ animRef, isMobile }) {
  const meshRef = useRef(null);
  const budget = isMobile ? QUALITY_BUDGETS.mobile : QUALITY_BUDGETS.desktop;

  const { geo, mat } = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, budget.blastProxyDetail);
    const m = new THREE.ShaderMaterial({
      vertexShader: VOLUMETRIC_BLAST_VERT,
      fragmentShader: VOLUMETRIC_BLAST_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      premultipliedAlpha: true,
      uniforms: {
        uTime: { value: 0 },
        uBlastProgress: { value: 0 },
        uDensity: { value: 0 },
        uHeat: { value: 1 },
        uSteps: { value: budget.raymarchSteps },
        uCooling: { value: 0 },
        uCameraLocal: { value: new THREE.Vector3(0, 0, 5) },
      },
    });
    return { geo: g, mat: m };
  }, [budget]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh?.material?.uniforms) return;
    const s = animRef.current;
    if (!s) return;

    const vis = s.blastDensity > 0.008 && s.blastRadius > 0.15;
    mesh.visible = vis;
    if (!vis) return;

    const rx = s.blastRadius * 1.18;
    const ry = s.blastRadius * 0.96;
    const rz = s.blastRadius * 1.06;
    mesh.scale.set(rx, ry, rz);

    const cam = state.camera.position;
    const u = mesh.material.uniforms;
    u.uTime.value = state.clock.getElapsedTime();
    u.uBlastProgress.value = s.blastProgress;
    u.uDensity.value = s.blastDensity;
    u.uHeat.value = Math.max(0.22, 1.18 - s.cooling * 0.92);
    u.uCooling.value = s.cooling;
    // Dynamically drop raymarch steps during cooling aftermath residual cloud
    u.uSteps.value = s.cooling > 0.35 ? budget.residualSteps : budget.raymarchSteps;
    u.uCameraLocal.value.set(cam.x / rx, cam.y / ry, cam.z / rz);
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} visible={false} renderOrder={4} />;
}

function ShockwaveRing({
  animRef,
  sharedAtmoSphere,
  scaleMult,
  delay,
  opacityMax,
  irregularity,
  colorInner,
  colorOuter,
}) {
  const meshRef = useRef(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHOCKWAVE_VERT,
        fragmentShader: SHOCKWAVE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uWaveProgress: { value: 0 },
          uIrregularity: { value: irregularity },
          uOpacity: { value: 0 },
          uColorInner: { value: new THREE.Color(colorInner) },
          uColorOuter: { value: new THREE.Color(colorOuter) },
        },
      }),
    [colorInner, colorOuter, irregularity]
  );

  useEffect(() => {
    return () => {
      mat.dispose();
    };
  }, [mat]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh?.material?.uniforms) return;
    const raw = animRef.current?.shockwaveProgress ?? 0;
    const t = THREE.MathUtils.clamp((raw - delay) / Math.max(1 - delay, 0.01), 0, 1);
    const vis = t > 0.005 && t < 0.995;
    mesh.visible = vis;
    if (!vis) return;

    const ease = 1 - Math.pow(1 - t, 2.35);
    const r = (1.2 + ease * 21.5) * scaleMult;
    mesh.scale.set(r * 0.9, r, r);
    const u = mesh.material.uniforms;
    u.uWaveProgress.value = t;
    u.uOpacity.value = Math.sin(t * Math.PI) * opacityMax;
  });

  return <mesh ref={meshRef} geometry={sharedAtmoSphere} material={mat} visible={false} renderOrder={5} />;
}

function BlastParticles({
  animRef,
  count,
  maxSpeed,
  sizeMin,
  sizeMax,
  spread,
  seed,
  colorLow,
  colorHigh,
}) {
  const ptsRef = useRef(null);
  const { gl } = useThree();

  const { geo, mat } = useMemo(() => {
    const d = buildBlastParticleData(count, { maxSpeed, sizeMin, sizeMax, seed, spread });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.origins, 3));
    g.setAttribute("aDirection", new THREE.BufferAttribute(d.dirs, 3));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(d.speeds, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(d.sizes, 1));
    g.setAttribute("aDelay", new THREE.BufferAttribute(d.delays, 1));
    g.setAttribute("aHeat", new THREE.BufferAttribute(d.heats, 1));

    const m = new THREE.ShaderMaterial({
      vertexShader: BLAST_PARTICLE_VERT,
      fragmentShader: BLAST_PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uBlastProgress: { value: 0 },
        uPixelRatio: { value: 1 },
        uColorLow: { value: new THREE.Color(colorLow) },
        uColorHigh: { value: new THREE.Color(colorHigh) },
      },
    });
    return { geo: g, mat: m };
  }, [count, maxSpeed, sizeMin, sizeMax, seed, spread, colorLow, colorHigh]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(() => {
    const pts = ptsRef.current;
    if (!pts?.material?.uniforms) return;
    const p = animRef.current?.debrisExpansion ?? 0;
    pts.visible = p > 0.005;
    if (!pts.visible) return;
    pts.material.uniforms.uBlastProgress.value = p;
    pts.material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  return <points ref={ptsRef} geometry={geo} material={mat} visible={false} renderOrder={3} />;
}

function IncursionContent({ animRef, isMobile, reducedMotion }) {
  const { size, gl, scene, camera } = useThree();
  const budget = isMobile ? QUALITY_BUDGETS.mobile : QUALITY_BUDGETS.desktop;
  const impactLightRef = useRef(null);
  const targetVecRef = useRef(null);

  // Precompile all shaders once before scroll hits the explosion to eliminate first-use stall
  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      // Safe no-op if renderer context is temporarily lost
    }
  }, [gl, scene, camera]);

  const { sharedSphere, sharedAtmoSphere, rockGeos, plasmaCurves } = useMemo(() => {
    return {
      sharedSphere: new THREE.SphereGeometry(1, budget.planetSegs, Math.round(budget.planetSegs * 0.72)),
      sharedAtmoSphere: new THREE.SphereGeometry(1, budget.atmoSegs, Math.round(budget.atmoSegs * 0.65)),
      rockGeos: buildRockGeometries(),
      plasmaCurves: buildPlasmaEjectionCurves(budget.plasmaEjections, 77341),
    };
  }, [budget]);

  useEffect(() => {
    return () => {
      sharedSphere.dispose();
      sharedAtmoSphere.dispose();
      rockGeos.forEach((g) => g.dispose());
    };
  }, [sharedSphere, sharedAtmoSphere, rockGeos]);

  useFrame((state) => {
    const cam = state.camera;
    const s = animRef.current;
    if (!s) return;

    const aspect = size.width / Math.max(size.height, 1);
    const vFov = THREE.MathUtils.degToRad(cam.fov);
    const tanHalfH = Math.tan(vFov * 0.5) * aspect;
    // Aspect-aware horizontal fit so both Earths (outer edges at ±(START_HALF_SEP + PLANET_RADIUS))
    // remain cleanly framed on portrait screens while desktop (aspect >= 1.25) keeps exact pull = 0.
    const revealFitZ = (START_HALF_SEP + PLANET_RADIUS + 0.9) / Math.max(tanHalfH, 0.16);
    const mobilePull = aspect < 1.25 ? Math.max(0, Math.min(56, revealFitZ - 35)) : 0;
    // Slight diagonal yaw on narrow portrait screens adds depth without altering trajectories.
    const portraitYaw = aspect < 0.75 ? 1.8 : 0;

    const p = s.cameraProgress;
    let cx = portraitYaw;
    let cy = aspect < 0.75 ? 3.8 : 3.2;
    let cz = 35 + mobilePull;

    if (p < 0.4) {
      const t = p / 0.4;
      cx = THREE.MathUtils.lerp(portraitYaw, 2.2 + portraitYaw * 0.4, t);
      cy = THREE.MathUtils.lerp(aspect < 0.75 ? 3.8 : 3.2, 1.3, t);
      cz = THREE.MathUtils.lerp(35 + mobilePull, 21.8 + mobilePull * 0.56, t);
    } else if (p < 0.65) {
      const t = (p - 0.4) / 0.25;
      cx = THREE.MathUtils.lerp(2.2 + portraitYaw * 0.4, 3.0, t);
      cy = THREE.MathUtils.lerp(1.3, 1.0, t);
      cz = THREE.MathUtils.lerp(21.8 + mobilePull * 0.56, 17.5 + mobilePull * 0.48, t);
    } else if (p < 0.85) {
      const t = (p - 0.65) / 0.2;
      const pull = 1 - Math.pow(1 - t, 2.4);
      cx = THREE.MathUtils.lerp(3.0, 5.2, pull);
      cy = THREE.MathUtils.lerp(1.0, 2.8, pull);
      cz = THREE.MathUtils.lerp(17.5 + mobilePull * 0.48, 32.5 + mobilePull * 0.76, pull);
    } else {
      const t = (p - 0.85) / 0.15;
      cx = THREE.MathUtils.lerp(5.2, 6.4, t);
      cy = THREE.MathUtils.lerp(2.8, 3.8, t);
      cz = THREE.MathUtils.lerp(32.5 + mobilePull * 0.76, 38.0 + mobilePull * 0.85, t);
    }

    let impY = 0;
    let impX = 0;
    if (!reducedMotion && s.blastProgress > 0.01 && s.blastProgress < 0.26) {
      const k = (s.blastProgress - 0.01) / 0.25;
      const env = Math.sin(k * Math.PI) * (1 - k);
      impX = Math.sin(k * 26.0) * env * 0.26;
      impY = Math.cos(k * 22.0) * env * 0.2;
    }

    if (reducedMotion) {
      cam.position.set(2.4, 2.2, 34 + mobilePull * 0.8);
    } else {
      cam.position.x = THREE.MathUtils.lerp(cam.position.x, cx + impX, 0.14);
      cam.position.y = THREE.MathUtils.lerp(cam.position.y, cy + impY, 0.14);
      cam.position.z = THREE.MathUtils.lerp(cam.position.z, cz, 0.14);
    }

    if (!targetVecRef.current) targetVecRef.current = new THREE.Vector3();
    targetVecRef.current.set(0, 0, 0);
    cam.lookAt(targetVecRef.current);

    if (impactLightRef.current) {
      impactLightRef.current.intensity = (s.impactLightIntensity * 14 + s.blastDensity * 24) * (1 - s.cooling * 0.78);
    }
  });

  return (
    <>
      {/* Deep Space Environment (3 parallax layers + domain-warped nebula) */}
      <ProceduralNebula />
      <StarLayer count={budget.distantStars} rMin={68} rMax={112} sizeMin={0.65} sizeMax={1.45} seed={99123} />
      <StarLayer count={budget.midStars} rMin={36} rMax={68} sizeMin={0.95} sizeMax={2.0} seed={55411} />
      <StarLayer count={budget.nearDust} rMin={16} rMax={38} sizeMin={1.25} sizeMax={2.5} seed={22789} />

      <ambientLight intensity={0.2} color="#101421" />
      <directionalLight position={[10, 8, 12]} intensity={0.44} color="#CBD7EA" />
      <pointLight
        ref={impactLightRef}
        position={[0, 0, 1.4]}
        color="#FFB347"
        distance={44}
        intensity={0}
      />

      <CollidingEarth
        cfg={REALITY_A}
        sharedSphere={sharedSphere}
        sharedAtmoSphere={sharedAtmoSphere}
        side={-1}
        animRef={animRef}
        isMobile={isMobile}
      />
      <CollidingEarth
        cfg={REALITY_B}
        sharedSphere={sharedSphere}
        sharedAtmoSphere={sharedAtmoSphere}
        side={1}
        animRef={animRef}
        isMobile={isMobile}
      />

      <SurfaceDebrisPool animRef={animRef} rockGeos={rockGeos} isMobile={isMobile} />
      <ContactEnergyVolume animRef={animRef} />
      <VolumetricCosmicBlast animRef={animRef} isMobile={isMobile} />

      {plasmaCurves.map((spec) => (
        <PlasmaEjectionArc key={spec.id} spec={spec} animRef={animRef} />
      ))}

      <ShockwaveRing
        animRef={animRef}
        sharedAtmoSphere={sharedAtmoSphere}
        scaleMult={1.0}
        delay={0}
        opacityMax={0.64}
        irregularity={0.055}
        colorInner="#FFF1D6"
        colorOuter="#F45D22"
      />
      <ShockwaveRing
        animRef={animRef}
        sharedAtmoSphere={sharedAtmoSphere}
        scaleMult={1.25}
        delay={0.14}
        opacityMax={0.34}
        irregularity={0.075}
        colorInner="#FFB347"
        colorOuter="#8055BD"
      />

      <BlastParticles
        animRef={animRef}
        count={budget.emberParticles}
        maxSpeed={25}
        sizeMin={0.85}
        sizeMax={2.8}
        spread={2.6}
        seed={71204}
        colorLow="#F45D22"
        colorHigh="#FFB347"
      />
      <BlastParticles
        animRef={animRef}
        count={budget.dustParticles}
        maxSpeed={16}
        sizeMin={1.2}
        sizeMax={3.4}
        spread={4.6}
        seed={88319}
        colorLow="#493027"
        colorHigh="#9C9DA8"
      />
    </>
  );
}

export default function IncursionScene({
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
      camera={{ fov: isMobile ? 48 : 42, near: 0.1, far: 240, position: [0, 3.2, 35] }}
      gl={{
        antialias: !isMobile,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#07080D", 1);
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
      <IncursionContent
        animRef={animRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
