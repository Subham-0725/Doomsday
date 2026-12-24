import * as THREE from "three";

export const PLANET_RADIUS = 4.6;
export const CLOUD_RADIUS = PLANET_RADIUS * 1.013;
export const ATMO_RADIUS = PLANET_RADIUS * 1.058;

// Direct convergence: well separated -> atmospheric contact -> solid contact
export const START_HALF_SEP = 10.2;
export const ATMO_CONTACT_HALF_SEP = ATMO_RADIUS;
export const SOLID_CONTACT_HALF_SEP = PLANET_RADIUS - 0.04;
export const MAX_BLAST_RADIUS = 14.4;

export const QUALITY_BUDGETS = {
  desktop: {
    planetSegs: 92,
    atmoSegs: 64,
    rockChunks: 68,
    smallFragments: 640,
    moltenFragments: 240,
    foregroundRemains: 14,
    emberParticles: 2000,
    dustParticles: 850,
    distantStars: 2800,
    midStars: 720,
    nearDust: 160,
    raymarchSteps: 18,
    residualSteps: 8,
    blastProxyDetail: 3,
    plasmaEjections: 6,
  },
  mobile: {
    planetSegs: 48,
    atmoSegs: 36,
    rockChunks: 22,
    smallFragments: 200,
    moltenFragments: 80,
    foregroundRemains: 6,
    emberParticles: 560,
    dustParticles: 280,
    distantStars: 1000,
    midStars: 260,
    nearDust: 60,
    raymarchSteps: 10,
    residualSteps: 6,
    blastProxyDetail: 2,
    plasmaEjections: 3,
  },
};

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

function seededNoise3(x, y, z, seed) {
  return (
    Math.sin(x * 3.7 + y * 2.1 + seed * 1.3) * 0.45 +
    Math.cos(z * 4.9 - x * 2.8 + seed * 2.7) * 0.35 +
    Math.sin(y * 7.3 + z * 5.2 - seed * 0.9) * 0.2
  );
}

/**
 * 8 distinct deterministically deformed 3D closed rock geometries.
 */
export function buildRockGeometries() {
  const configs = [
    { type: "ico", detail: 1, sx: 1.28, sy: 0.52, sz: 0.96, deform: 0.3, freq: 1.25, seed: 11 }, // thin crust plate
    { type: "ico", detail: 1, sx: 0.92, sy: 1.2, sz: 0.84, deform: 0.34, freq: 1.4, seed: 23 }, // angular boulder
    { type: "dodeca", detail: 0, sx: 1.5, sy: 0.6, sz: 0.7, deform: 0.26, freq: 1.15, seed: 37 }, // elongated shard
    { type: "ico", detail: 1, sx: 1.0, sy: 0.86, sz: 1.15, deform: 0.35, freq: 1.6, seed: 53 }, // compact mantle chunk
    { type: "ico", detail: 2, sx: 1.16, sy: 0.76, sz: 0.9, deform: 0.28, freq: 1.5, seed: 71 }, // medium irregular chunk
    { type: "dodeca", detail: 0, sx: 0.78, sy: 1.32, sz: 0.94, deform: 0.32, freq: 1.3, seed: 89 }, // fractured wedge
    { type: "ico", detail: 2, sx: 1.34, sy: 0.66, sz: 1.04, deform: 0.3, freq: 1.85, seed: 109 }, // jagged slab
    { type: "ico", detail: 1, sx: 0.88, sy: 0.94, sz: 1.38, deform: 0.33, freq: 1.45, seed: 131 }, // splinter chunk
  ];

  return configs.map((cfg) => {
    const geo =
      cfg.type === "dodeca"
        ? new THREE.DodecahedronGeometry(1, cfg.detail)
        : new THREE.IcosahedronGeometry(1, cfg.detail);

    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    const dir = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      dir.copy(v).normalize();
      const n = seededNoise3(
        dir.x * cfg.freq,
        dir.y * cfg.freq,
        dir.z * cfg.freq,
        cfg.seed
      );
      v.multiplyScalar(1 + n * cfg.deform);
      v.set(v.x * cfg.sx, v.y * cfg.sy, v.z * cfg.sz);
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  });
}

/**
 * Deterministic surface-derived fragments originating on the collision-facing caps of both Earths.
 * Supports smooth two-stage motion (pre-blast detachment -> blast acceleration).
 */
export function buildSurfaceFragmentData(
  count,
  { sizeMin, sizeMax, seed = 6101, capAngle = 1.18, variantCount = 8 }
) {
  const rng = mulberry32(seed);
  const items = [];
  const tmpAxis = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const impactDir = new THREE.Vector3(-side, 0, 0);

    const cosTheta = Math.cos(capAngle * Math.sqrt(rng()));
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
    const phi = rng() * Math.PI * 2;

    const surfaceNormal = new THREE.Vector3(
      -side * cosTheta,
      sinTheta * Math.cos(phi),
      sinTheta * Math.sin(phi)
    ).normalize();

    const origin = new THREE.Vector3(
      side * SOLID_CONTACT_HALF_SEP + surfaceNormal.x * (PLANET_RADIUS - 0.06),
      surfaceNormal.y * (PLANET_RADIUS - 0.06),
      surfaceNormal.z * (PLANET_RADIUS - 0.06)
    );

    tmpAxis.crossVectors(surfaceNormal, up);
    if (tmpAxis.lengthSq() < 0.001) tmpAxis.set(0, 0, 1);
    tmpAxis.normalize();

    const awayFromCenter = origin.clone().normalize();
    const preBlastDir = surfaceNormal
      .clone()
      .multiplyScalar(0.35)
      .addScaledVector(awayFromCenter, 0.45)
      .addScaledVector(tmpAxis, (rng() - 0.5) * 0.68)
      .normalize();

    const blastDir = awayFromCenter
      .clone()
      .add(new THREE.Vector3((rng() - 0.5) * 0.45, (rng() - 0.5) * 0.58, (rng() - 0.5) * 0.58))
      .normalize();

    const radiusFrac = sizeMin + Math.pow(rng(), 1.75) * (sizeMax - sizeMin);
    const scale = radiusFrac * PLANET_RADIUS;

    const releaseDelay = Math.pow(1 - cosTheta, 0.9) * 0.45 + rng() * 0.25;
    const preBlastDist = 0.6 + rng() * 2.8;
    const blastDist = 6.8 + Math.pow(rng(), 0.72) * 20.5;

    const rotAxis = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
    const initialQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2)
    );
    const rotAmount = (1.5 + rng() * 5.0) * (sizeMax / Math.max(radiusFrac, 0.005) > 2.4 ? 1.2 : 0.72);

    const scaleAniso = new THREE.Vector3(
      0.68 + rng() * 0.78,
      0.62 + rng() * 0.72,
      0.68 + rng() * 0.78
    );

    items.push({
      origin,
      preBlastDir,
      blastDir,
      preBlastDist,
      blastDist,
      scale,
      scaleAniso,
      releaseDelay,
      rotAxis,
      initialQuat,
      rotAmount,
      side,
      impactDot: surfaceNormal.dot(impactDir),
      heat: 0.35 + rng() * 0.65,
      variantIdx: i % variantCount,
    });
  }

  return items;
}

/**
 * Prominent foreground planetary remains emerging into the camera parallax lane during aftermath.
 * Biased away from the screen center so they never obstruct final typography.
 */
export function buildForegroundRemainsData(count, seed = 99817) {
  const rng = mulberry32(seed);
  const items = [];

  for (let i = 0; i < count; i++) {
    const signX = i % 2 === 0 ? -1 : 1;
    const sideAngle = (rng() - 0.5) * 1.15;
    const dir = new THREE.Vector3(
      signX * (0.58 + rng() * 0.42),
      Math.sin(sideAngle) * 0.78,
      0.42 + rng() * 0.52 // toward camera parallax zone (still behind camera at z~37)
    ).normalize();

    const origin = dir.clone().multiplyScalar(0.8 + rng() * 2.2);
    const blastDist = 14.0 + rng() * 11.0;
    const scale = 0.24 + Math.pow(rng(), 1.4) * 0.44;
    const scaleAniso = new THREE.Vector3(
      0.75 + rng() * 0.65,
      0.62 + rng() * 0.55,
      0.75 + rng() * 0.65
    );
    const rotAxis = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
    const initialQuat = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2)
    );
    const rotAmount = 0.8 + rng() * 2.2;

    items.push({
      origin,
      blastDir: dir,
      blastDist,
      scale,
      scaleAniso,
      rotAxis,
      initialQuat,
      rotAmount,
      variantIdx: i % 8,
    });
  }

  return items;
}

/**
 * Curved asymmetric directional plasma ejections extending from the explosion.
 */
export function buildPlasmaEjectionCurves(count = 6, seed = 77341) {
  const rng = mulberry32(seed);
  const curves = [];

  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.55;
    const elev = (rng() - 0.5) * 0.95;
    const dir = new THREE.Vector3(
      Math.cos(baseAngle) * Math.cos(elev) * (rng() > 0.3 ? 1.15 : 0.72),
      Math.sin(elev),
      Math.sin(baseAngle) * Math.cos(elev)
    ).normalize();

    const len = 8.5 + rng() * 6.5;
    const pts = [];
    for (let s = 0; s <= 5; s++) {
      const u = s / 5;
      pts.push(
        new THREE.Vector3(
          dir.x * len * u + (rng() - 0.5) * 2.2 * Math.sin(u * Math.PI),
          dir.y * len * u + (rng() - 0.5) * 2.4 * Math.sin(u * Math.PI),
          dir.z * len * u + (rng() - 0.5) * 1.9 * Math.sin(u * Math.PI)
        )
      );
    }

    curves.push({
      id: `plasma-${i}`,
      curve: new THREE.CatmullRomCurve3(pts, false, "centripetal"),
      radius: 0.22 + rng() * 0.28,
      seed: 17 + i * 29,
      delay: rng() * 0.14,
    });
  }

  return curves;
}

export function buildBlastParticleData(
  count,
  { maxSpeed = 24, sizeMin = 0.8, sizeMax = 2.8, seed = 918273, spread = 2.2 }
) {
  const rng = mulberry32(seed);
  const origins = new Float32Array(count * 3);
  const dirs = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const delays = new Float32Array(count);
  const heats = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = rng() * Math.PI * 2;
    const u = rng() * 2 - 1;
    const r = Math.sqrt(Math.max(0, 1 - u * u));

    origins[i * 3] = (rng() - 0.5) * spread * 0.55;
    origins[i * 3 + 1] = (rng() - 0.5) * spread;
    origins[i * 3 + 2] = (rng() - 0.5) * spread;

    dirs[i * 3] = r * Math.cos(theta) * (0.78 + rng() * 0.38);
    dirs[i * 3 + 1] = u * (0.9 + rng() * 0.25);
    dirs[i * 3 + 2] = r * Math.sin(theta) * (0.9 + rng() * 0.25);

    speeds[i] = maxSpeed * (0.22 + Math.pow(rng(), 0.85) * 0.78);
    sizes[i] = sizeMin + Math.pow(rng(), 2.2) * (sizeMax - sizeMin);
    delays[i] = rng() * 0.28;
    heats[i] = rng();
  }

  return { origins, dirs, speeds, sizes, delays, heats };
}

export function buildStarLayerData(count, { rMin, rMax, sizeMin, sizeMax, seed = 99123 }) {
  const rng = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const brightness = new Float32Array(count);
  const seeds = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = rMin + rng() * (rMax - rMin);
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    sizes[i] = sizeMin + Math.pow(rng(), 2.2) * (sizeMax - sizeMin);
    brightness[i] = 0.28 + Math.pow(rng(), 1.4) * 0.72;
    seeds[i] = rng() * 100.0;

    const tint = rng();
    if (tint < 0.62) c.set("#DCE6F5");
    else if (tint < 0.86) c.set("#8BB4E8");
    else c.set("#FFE4C2");
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  return { positions, sizes, brightness, seeds, colors };
}
