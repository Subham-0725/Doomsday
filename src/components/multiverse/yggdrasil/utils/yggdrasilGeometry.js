import * as THREE from "three";

// Normalized tree height H = 28 world units, local origin at root-to-trunk junction (y = 0).
export const TREE_HEIGHT = 28;

export const YGGDRASIL_BUDGETS = {
  desktop: {
    trunkStrands: 44,
    primaryRoots: 22,
    rootBundleStrands: 2,
    secondaryRoots: 76,
    fineRoots: 240,
    primaryBranches: 20,
    primaryBundleStrands: 4,
    secondaryBranches: 116,
    tertiaryBranches: 380,
    fineCanopyStrands: 1350,
    trunkSegs: 44,
    branchSegs: 18,
    fineSegs: 8,
    radialMajor: 6,
    radialFine: 3,
    pathParticles: 420,
    ambientDust: 480,
    distantStars: 1800,
    midStars: 480,
  },
  mobile: {
    trunkStrands: 22,
    primaryRoots: 12,
    rootBundleStrands: 2,
    secondaryRoots: 36,
    fineRoots: 100,
    primaryBranches: 12,
    primaryBundleStrands: 2,
    secondaryBranches: 52,
    tertiaryBranches: 150,
    fineCanopyStrands: 480,
    trunkSegs: 28,
    branchSegs: 12,
    fineSegs: 6,
    radialMajor: 5,
    radialFine: 3,
    pathParticles: 140,
    ambientDust: 180,
    distantStars: 760,
    midStars: 180,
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

function computeStableFrames(curve, segments) {
  const points = [];
  const tangents = [];
  const normals = [];
  const binormals = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    points.push(curve.getPointAt(t));
    tangents.push(curve.getTangentAt(t).normalize());
  }

  const ref =
    Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const n0 = new THREE.Vector3().crossVectors(tangents[0], ref).normalize();
  const b0 = new THREE.Vector3().crossVectors(tangents[0], n0).normalize();
  normals.push(n0);
  binormals.push(b0);

  const q = new THREE.Quaternion();
  for (let i = 1; i <= segments; i++) {
    const prevN = normals[i - 1].clone();
    q.setFromUnitVectors(tangents[i - 1], tangents[i]);
    prevN.applyQuaternion(q).normalize();
    const bi = new THREE.Vector3().crossVectors(tangents[i], prevN).normalize();
    normals.push(prevN);
    binormals.push(bi);
  }

  return { points, tangents, normals, binormals };
}

function createBatchBuilder() {
  const positions = [];
  const normals = [];
  const pathProgress = [];
  const pathDistance = [];
  const growthStart = [];
  const growthEnd = [];
  const energyPhase = [];
  const energySpeed = [];
  const colourVar = [];
  const tipFade = [];
  const indices = [];

  return {
    addStrand({
      curve,
      segments,
      radialSegs,
      startRadius,
      endRadius,
      taperPower = 1.15,
      distOffset = 0,
      gStart = 0,
      gEnd = 1,
      ePhase = 0,
      eSpeed = 1,
      cVar = 0.5,
      fadeEnd = 0,
      reverseDistance = false,
      seed = 1,
    }) {
      const length = curve.getLength();
      const { points, normals: fN, binormals: fB } = computeStableFrames(curve, segments);
      const baseVertex = positions.length / 3;
      const ringStride = radialSegs + 1;
      const v = new THREE.Vector3();
      const n = new THREE.Vector3();

      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        // Gentle organic thickness breathing so strands never look like sterile pipes
        const swell = 1 + Math.sin(u * 6.5 + seed) * 0.08;
        const radius = Math.max(
          0.007,
          (startRadius * Math.pow(1 - u, taperPower) + endRadius * u) * swell
        );
        const dist = reverseDistance
          ? Math.max(0, distOffset - u * length)
          : distOffset + u * length;
        const center = points[i];
        const fn = fN[i];
        const fb = fB[i];

        for (let j = 0; j <= radialSegs; j++) {
          const theta = (j / radialSegs) * Math.PI * 2;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);

          n.set(
            fn.x * cosT + fb.x * sinT,
            fn.y * cosT + fb.y * sinT,
            fn.z * cosT + fb.z * sinT
          ).normalize();

          v.set(
            center.x + n.x * radius,
            center.y + n.y * radius,
            center.z + n.z * radius
          );

          positions.push(v.x, v.y, v.z);
          normals.push(n.x, n.y, n.z);
          pathProgress.push(u);
          pathDistance.push(dist);
          growthStart.push(gStart);
          growthEnd.push(gEnd);
          energyPhase.push(ePhase);
          energySpeed.push(eSpeed);
          colourVar.push(cVar);
          tipFade.push(fadeEnd);
        }
      }

      for (let i = 0; i < segments; i++) {
        for (let j = 0; j < radialSegs; j++) {
          const a = baseVertex + i * ringStride + j;
          const b = baseVertex + (i + 1) * ringStride + j;
          const c = baseVertex + (i + 1) * ringStride + (j + 1);
          const d = baseVertex + i * ringStride + (j + 1);
          indices.push(a, b, d);
          indices.push(b, c, d);
        }
      }
    },

    buildGeometry() {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
      geo.setAttribute("aPathProgress", new THREE.Float32BufferAttribute(pathProgress, 1));
      geo.setAttribute("aPathDistance", new THREE.Float32BufferAttribute(pathDistance, 1));
      geo.setAttribute("aGrowthStart", new THREE.Float32BufferAttribute(growthStart, 1));
      geo.setAttribute("aGrowthEnd", new THREE.Float32BufferAttribute(growthEnd, 1));
      geo.setAttribute("aEnergyPhase", new THREE.Float32BufferAttribute(energyPhase, 1));
      geo.setAttribute("aEnergySpeed", new THREE.Float32BufferAttribute(energySpeed, 1));
      geo.setAttribute("aColourVariation", new THREE.Float32BufferAttribute(colourVar, 1));
      geo.setAttribute("aTipFade", new THREE.Float32BufferAttribute(tipFade, 1));
      geo.setIndex(indices);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return geo;
    },
  };
}

function sampleTrunkRadius(t) {
  // Powerful broad root flare -> sculpted organic waist -> smooth expansion into canopy
  const baseFlare = Math.pow(1 - t, 2.0) * 1.65;
  const topFlare = Math.pow(t, 2.2) * 1.95;
  return 0.85 + baseFlare + topFlare;
}

/**
 * Phase 6.1 — Reconstructed MCU-inspired Yggdrasil generator.
 * - Eliminates shallow bowl silhouette by distributing primary branches across 4 height/direction tiers.
 * - Eliminates rope-like trunk via 3 strand thickness classes + irregular independent twist frequencies.
 * - Expands root network into multi-strand bundles balancing the upper canopy.
 * - Still batches into exactly 3 indexed BufferGeometries (trunk, major/secondary/roots, fine canopy).
 */
export function buildYggdrasilTree(isMobile = false) {
  const b = isMobile ? YGGDRASIL_BUDGETS.mobile : YGGDRASIL_BUDGETS.desktop;
  const rng = mulberry32(20260618);

  const trunkBatch = createBatchBuilder();
  const branchBatch = createBatchBuilder();
  const fineBatch = createBatchBuilder();
  const particleCurves = [];

  // ---- 1. Sculpted central trunk spine ----
  const trunkH = TREE_HEIGHT * 0.34; // ~9.5 units
  const trunkSpine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.8, 0),
    new THREE.Vector3(-0.65, trunkH * 0.28, 0.42),
    new THREE.Vector3(0.48, trunkH * 0.64, -0.36),
    new THREE.Vector3(0.08, trunkH, 0.12),
  ]);
  const spineFrames = computeStableFrames(trunkSpine, 48);

  // Interwoven irregular trunk strands (3 thickness hierarchies)
  const trunkAttachPoints = [];
  for (let i = 0; i < b.trunkStrands; i++) {
    const tier = i % 5 === 0 ? "thick" : i % 2 === 0 ? "med" : "fine";
    const phase = (i / b.trunkStrands) * Math.PI * 2 + (rng() - 0.5) * 0.6;
    const twistDir = rng() > 0.45 ? 1 : -1;
    const twistTurns = 0.45 + rng() * 0.95; // Irregular weave (not uniform braided rope)
    const radialFactor = tier === "thick" ? 0.62 + rng() * 0.35 : tier === "med" ? 0.4 + rng() * 0.68 : 0.25 + rng() * 0.85;
    const pts = [];

    for (let s = 0; s <= 14; s++) {
      const t = s / 14;
      const idx = Math.min(48, Math.round(t * 48));
      const basePt = spineFrames.points[idx];
      const fn = spineFrames.normals[idx];
      const fb = spineFrames.binormals[idx];

      const wobble = Math.sin(t * (3.5 + (i % 4) * 1.1) + phase) * 0.32;
      const angle = phase + twistDir * twistTurns * Math.PI * 2 * t * 0.42 + wobble;
      const rad = sampleTrunkRadius(t) * radialFactor;
      pts.push(
        new THREE.Vector3(
          basePt.x + (fn.x * Math.cos(angle) + fb.x * Math.sin(angle)) * rad,
          basePt.y + (fn.y * Math.cos(angle) + fb.y * Math.sin(angle)) * rad,
          basePt.z + (fn.z * Math.cos(angle) + fb.z * Math.sin(angle)) * rad
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const gStart = 0.08 + rng() * 0.14;
    const gEnd = gStart + 0.25 + rng() * 0.08;
    const startR = tier === "thick" ? 0.145 + rng() * 0.045 : tier === "med" ? 0.085 + rng() * 0.03 : 0.04 + rng() * 0.02;
    const endR = startR * (0.68 + rng() * 0.16);
    const cVar = tier === "thick" ? 0.58 + rng() * 0.38 : tier === "med" ? 0.25 + rng() * 0.55 : rng() * 0.45;

    trunkBatch.addStrand({
      curve,
      segments: b.trunkSegs,
      radialSegs: tier === "fine" ? b.radialFine : b.radialMajor,
      startRadius: startR,
      endRadius: endR,
      taperPower: 1.0,
      distOffset: 8.5,
      gStart,
      gEnd,
      ePhase: rng() * Math.PI * 2,
      eSpeed: 0.58 + rng() * 0.52,
      cVar,
      fadeEnd: 0,
      seed: i * 3.7,
    });

    // Save attachment points across upper 40% of trunk so branches don't all start at one height
    for (const frac of [0.64, 0.82, 0.98]) {
      trunkAttachPoints.push({
        point: curve.getPointAt(frac),
        tangent: curve.getTangentAt(frac).normalize(),
        dist: 8.5 + curve.getLength() * frac,
        frac,
        gStart,
        gEnd,
      });
    }

    if (i % 3 === 0) particleCurves.push({ curve, gStart, gEnd });
  }

  // ---- 2. Expansive multi-strand temporal root system ----
  const primaryRootList = [];
  for (let i = 0; i < b.primaryRoots; i++) {
    const angle = (i / b.primaryRoots) * Math.PI * 2 + (rng() - 0.5) * 0.42;
    const spread = 8.5 + rng() * 6.8; // Wide ~80–110% of H root balance
    const drop = 5.4 + rng() * 3.2;
    const zScale = 0.68 + rng() * 0.45;

    const p0 = new THREE.Vector3(Math.cos(angle) * 1.15, 0.35 + rng() * 0.85, Math.sin(angle) * 0.95);
    const p1 = new THREE.Vector3(Math.cos(angle) * 2.8, -drop * 0.28, Math.sin(angle) * 2.3 * zScale);
    const p2 = new THREE.Vector3(
      Math.cos(angle + (rng() - 0.5) * 0.55) * spread * 0.58,
      -drop * 0.66 + (rng() - 0.5) * 1.35,
      Math.sin(angle + (rng() - 0.5) * 0.55) * spread * 0.52 * zScale
    );
    const p3 = new THREE.Vector3(
      Math.cos(angle + (rng() - 0.5) * 0.72) * spread,
      -drop - (rng() - 0.25) * 2.1,
      Math.sin(angle + (rng() - 0.5) * 0.72) * spread * 0.68 * zScale
    );

    const mainRootCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3], false, "centripetal");
    const rootLen = mainRootCurve.getLength();
    const gStart = 0.06 + rng() * 0.1;
    const gEnd = gStart + 0.24 + rng() * 0.08;

    // Multi-strand root bundles for visual weight
    for (let s = 0; s < b.rootBundleStrands; s++) {
      const pts = [];
      const bPhase = s * Math.PI + rng() * 1.2;
      const bSpread = s === 0 ? 0.0 : 0.16 + rng() * 0.22;
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        const pt = mainRootCurve.getPointAt(u);
        const off = bSpread * (0.3 + u * 1.6);
        pts.push(
          new THREE.Vector3(
            pt.x + Math.cos(bPhase + u * 3.8) * off,
            pt.y + Math.sin(bPhase + u * 3.2) * off * 0.65,
            pt.z + Math.sin(bPhase + u * 4.1) * off * 0.75
          )
        );
      }
      const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
      branchBatch.addStrand({
        curve: c,
        segments: b.branchSegs,
        radialSegs: s === 0 ? b.radialMajor : b.radialFine,
        startRadius: s === 0 ? 0.14 + rng() * 0.05 : 0.07 + rng() * 0.025,
        endRadius: s === 0 ? 0.022 : 0.012,
        taperPower: 1.25,
        distOffset: 8.5,
        reverseDistance: true, // Energy flows inward from outer roots -> trunk
        gStart,
        gEnd,
        ePhase: rng() * Math.PI * 2,
        eSpeed: 0.56 + rng() * 0.35,
        cVar: s === 0 ? 0.42 + rng() * 0.42 : 0.18 + rng() * 0.38,
        fadeEnd: 1.0,
        seed: i * 5.1 + s,
      });
    }

    primaryRootList.push({ curve: mainRootCurve, gStart, gEnd, len: rootLen });
    if (i % 3 === 0) particleCurves.push({ curve: mainRootCurve, gStart, gEnd });
  }

  for (let i = 0; i < b.secondaryRoots; i++) {
    const parent = primaryRootList[i % primaryRootList.length];
    const attT = 0.24 + rng() * 0.62;
    const origin = parent.curve.getPointAt(attT);
    const tan = parent.curve.getTangentAt(attT).normalize();
    const dir = tan
      .clone()
      .add(new THREE.Vector3((rng() - 0.5) * 1.25, -0.25 - rng() * 0.55, (rng() - 0.5) * 1.0))
      .normalize();
    const len = 2.8 + rng() * 4.2;
    const curve = new THREE.CatmullRomCurve3([
      origin.clone(),
      origin.clone().addScaledVector(dir, len * 0.48).add(new THREE.Vector3((rng() - 0.5) * 0.75, -0.35, (rng() - 0.5) * 0.75)),
      origin.clone().addScaledVector(dir, len),
    ]);
    const gStart = parent.gStart + attT * (parent.gEnd - parent.gStart);
    const gEnd = Math.min(0.62, gStart + 0.18 + rng() * 0.08);
    fineBatch.addStrand({
      curve,
      segments: b.fineSegs,
      radialSegs: b.radialFine,
      startRadius: 0.048 + rng() * 0.015,
      endRadius: 0.011,
      distOffset: Math.max(1.0, 8.5 - parent.len * attT),
      reverseDistance: true,
      gStart,
      gEnd,
      ePhase: rng() * Math.PI * 2,
      eSpeed: 0.55 + rng() * 0.4,
      cVar: 0.18 + rng() * 0.48,
      fadeEnd: 1.0,
      seed: i * 2.3,
    });
  }

  for (let i = 0; i < b.fineRoots; i++) {
    const parent = primaryRootList[i % primaryRootList.length];
    const attT = 0.35 + rng() * 0.58;
    const origin = parent.curve.getPointAt(attT);
    const tan = parent.curve.getTangentAt(attT).normalize();
    const dir = tan
      .clone()
      .add(new THREE.Vector3((rng() - 0.5) * 1.6, -0.35 + rng() * 0.5, (rng() - 0.5) * 1.35))
      .normalize();
    const len = 1.4 + rng() * 2.6;
    const curve = new THREE.CatmullRomCurve3([
      origin.clone(),
      origin.clone().addScaledVector(dir, len * 0.52),
      origin.clone().addScaledVector(dir, len),
    ]);
    const gStart = parent.gStart + attT * (parent.gEnd - parent.gStart);
    const gEnd = Math.min(0.75, gStart + 0.12 + rng() * 0.06);
    fineBatch.addStrand({
      curve,
      segments: Math.max(4, Math.round(b.fineSegs * 0.65)),
      radialSegs: 3,
      startRadius: 0.02 + rng() * 0.008,
      endRadius: 0.006,
      distOffset: Math.max(0.5, 8.5 - parent.len * attT),
      reverseDistance: true,
      gStart,
      gEnd,
      ePhase: rng() * Math.PI * 2,
      eSpeed: 0.6 + rng() * 0.5,
      cVar: rng() * 0.55,
      fadeEnd: 1.0,
      seed: i * 1.7,
    });
  }

  // ---- 3. Organic multi-tier primary branch bundles (NO shallow bowl shape!) ----
  const primaryList = [];
  for (let i = 0; i < b.primaryBranches; i++) {
    // 4 distinct canopy tiers to build a monumental irregular crown
    const tierIdx = i % 4;
    const isLowerWide = tierIdx === 0;
    const isMidLat = tierIdx === 1;
    const isUpperCrown = tierIdx === 2;
    // tierIdx === 3: forward/back depth lobe

    const candidates = trunkAttachPoints.filter((tp) =>
      isLowerWide ? tp.frac < 0.72 : isMidLat ? tp.frac >= 0.7 && tp.frac < 0.9 : tp.frac >= 0.88
    );
    const attach = candidates[(i * 7) % Math.max(1, candidates.length)] || trunkAttachPoints[i % trunkAttachPoints.length];

    const az = (i / b.primaryBranches) * Math.PI * 2 + (rng() - 0.5) * 0.38;
    const elev = isLowerWide
      ? -0.04 + rng() * 0.22 // Horizontal / subtle gentle droop for wide MCU base canopy
      : isMidLat
        ? 0.24 + rng() * 0.28
        : isUpperCrown
          ? 0.62 + rng() * 0.38
          : 0.34 + rng() * 0.3;

    const len = isLowerWide
      ? 12.2 + rng() * 5.2
      : isMidLat
        ? 11.2 + rng() * 4.6
        : isUpperCrown
          ? 9.2 + rng() * 4.2
          : 9.8 + rng() * 3.8;

    const dir = new THREE.Vector3(
      Math.cos(az) * Math.cos(elev) * (isLowerWide ? 1.32 : isUpperCrown ? 0.78 : 1.08),
      Math.sin(elev) * (isUpperCrown ? 1.28 : 1.02),
      Math.sin(az) * Math.cos(elev) * (tierIdx === 3 ? 1.15 : 0.76)
    ).normalize();

    const p0 = attach.point.clone();
    const p1 = p0.clone().addScaledVector(attach.tangent.clone().lerp(dir, 0.45).normalize(), len * 0.28);
    const p2 = p0
      .clone()
      .addScaledVector(dir, len * 0.6)
      .add(new THREE.Vector3((rng() - 0.5) * 2.2, (isLowerWide ? -0.35 : 0.55) + rng() * 1.1, (rng() - 0.5) * 1.5));
    const p3 = p0
      .clone()
      .addScaledVector(dir, len * 0.86)
      .add(new THREE.Vector3((rng() - 0.5) * 2.4, (isLowerWide ? -0.5 : 0.9) + rng() * 0.9, (rng() - 0.5) * 1.8));
    const p4 = p0
      .clone()
      .addScaledVector(dir, len)
      .add(new THREE.Vector3((rng() - 0.5) * 2.2, (isLowerWide ? 0.15 : 1.2) + rng() * 0.8, (rng() - 0.5) * 1.6));

    const parentCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3, p4], false, "centripetal");
    const parentAttG = attach.gStart + attach.frac * (attach.gEnd - attach.gStart);
    const gStart = Math.min(0.42, parentAttG);
    const gEnd = gStart + 0.25 + rng() * 0.08;
    const ePhase = rng() * Math.PI * 2;
    const eSpeed = 0.65 + rng() * 0.38;

    for (let s = 0; s < b.primaryBundleStrands; s++) {
      const pts = [];
      const bPhase = (s / b.primaryBundleStrands) * Math.PI * 2 + rng();
      const bSpread = s === 0 ? 0.0 : 0.14 + rng() * 0.24;
      for (let k = 0; k <= 7; k++) {
        const u = k / 7;
        const pt = parentCurve.getPointAt(u);
        const off = bSpread * (0.3 + u * 1.65);
        pts.push(
          new THREE.Vector3(
            pt.x + Math.cos(bPhase + u * 4.5) * off,
            pt.y + Math.sin(bPhase + u * 3.9) * off * 0.8,
            pt.z + Math.sin(bPhase + u * 4.3) * off * 0.85
          )
        );
      }
      const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
      branchBatch.addStrand({
        curve: c,
        segments: b.branchSegs,
        radialSegs: s === 0 ? b.radialMajor : b.radialFine,
        startRadius: s === 0 ? 0.125 + rng() * 0.035 : 0.064 + rng() * 0.022,
        endRadius: s === 0 ? 0.028 : 0.015,
        taperPower: 1.2,
        distOffset: attach.dist,
        gStart,
        gEnd,
        ePhase: ePhase + s * 0.35,
        eSpeed,
        cVar: s === 0 ? 0.62 + rng() * 0.35 : 0.25 + rng() * 0.55,
        fadeEnd: s === 0 ? 0.28 : 0.68,
        seed: i * 4.3 + s,
      });
    }

    primaryList.push({ curve: parentCurve, baseDist: attach.dist, len: parentCurve.getLength(), gStart, gEnd, ePhase });
    particleCurves.push({ curve: parentCurve, gStart, gEnd });
  }

  // ---- 4. Secondary branches with horizontal, diagonal & gentle downward variation ----
  const secondaryList = [];
  for (let i = 0; i < b.secondaryBranches; i++) {
    const parent = primaryList[i % primaryList.length];
    const attT = 0.2 + rng() * 0.72;
    const origin = parent.curve.getPointAt(attT);
    const tan = parent.curve.getTangentAt(attT).normalize();
    const outDir = new THREE.Vector3(origin.x, origin.y * 0.35, origin.z).normalize();

    const droopOrRise = (rng() - 0.34) * 0.95; // Allows natural horizontal & gentle downward arcs
    const dir = tan
      .clone()
      .multiplyScalar(0.5)
      .addScaledVector(outDir, 0.36)
      .add(new THREE.Vector3((rng() - 0.5) * 0.95, droopOrRise, (rng() - 0.5) * 0.9))
      .normalize();

    const len = 4.2 + rng() * 4.4;
    const curve = new THREE.CatmullRomCurve3([
      origin.clone(),
      origin.clone().addScaledVector(tan.clone().lerp(dir, 0.48).normalize(), len * 0.46),
      origin.clone().addScaledVector(dir, len).add(new THREE.Vector3((rng() - 0.5) * 1.4, (rng() - 0.4) * 0.9, (rng() - 0.5) * 1.2)),
    ]);

    const parentAttG = parent.gStart + attT * (parent.gEnd - parent.gStart);
    const gStart = Math.min(0.68, parentAttG + 0.01);
    const gEnd = Math.min(0.84, gStart + 0.16 + rng() * 0.08);
    const distOffset = parent.baseDist + attT * parent.len;

    branchBatch.addStrand({
      curve,
      segments: Math.max(8, Math.round(b.branchSegs * 0.72)),
      radialSegs: b.radialFine,
      startRadius: 0.052 + rng() * 0.022,
      endRadius: 0.013,
      taperPower: 1.15,
      distOffset,
      gStart,
      gEnd,
      ePhase: parent.ePhase + rng() * 0.9,
      eSpeed: 0.65 + rng() * 0.42,
      cVar: 0.25 + rng() * 0.65,
      fadeEnd: 0.85,
      seed: i * 1.9,
    });

    secondaryList.push({ curve, distOffset, len: curve.getLength(), gStart, gEnd });
    if (i % 6 === 0) particleCurves.push({ curve, gStart, gEnd });
  }

  // ---- 5. Tertiary branches & dense clustered fine timeline canopy ----
  const tertiaryList = [];
  for (let i = 0; i < b.tertiaryBranches; i++) {
    const parent = secondaryList[i % secondaryList.length];
    const attT = 0.18 + rng() * 0.75;
    const origin = parent.curve.getPointAt(attT);
    const tan = parent.curve.getTangentAt(attT).normalize();
    const dir = tan
      .clone()
      .add(new THREE.Vector3((rng() - 0.5) * 1.3, (rng() - 0.35) * 1.1, (rng() - 0.5) * 1.15))
      .normalize();
    const len = 2.0 + rng() * 2.8;
    const curve = new THREE.CatmullRomCurve3([
      origin.clone(),
      origin.clone().addScaledVector(dir, len * 0.52).add(new THREE.Vector3((rng() - 0.5) * 0.55, (rng() - 0.4) * 0.45, (rng() - 0.5) * 0.55)),
      origin.clone().addScaledVector(dir, len),
    ]);

    const parentAttG = parent.gStart + attT * (parent.gEnd - parent.gStart);
    const gStart = Math.min(0.8, parentAttG);
    const gEnd = Math.min(0.94, gStart + 0.14 + rng() * 0.06);
    const distOffset = parent.distOffset + attT * parent.len;

    fineBatch.addStrand({
      curve,
      segments: b.fineSegs,
      radialSegs: 3,
      startRadius: 0.026 + rng() * 0.012,
      endRadius: 0.008,
      distOffset,
      gStart,
      gEnd,
      ePhase: rng() * Math.PI * 2,
      eSpeed: 0.65 + rng() * 0.5,
      cVar: 0.18 + rng() * 0.78,
      fadeEnd: 1.0,
      seed: i * 1.3,
    });

    tertiaryList.push({ curve, distOffset, len: curve.getLength(), gStart, gEnd });
  }

  for (let i = 0; i < b.fineCanopyStrands; i++) {
    const parent =
      i % 4 === 0
        ? secondaryList[i % secondaryList.length]
        : tertiaryList[i % tertiaryList.length];
    const attT = 0.16 + rng() * 0.8;
    const origin = parent.curve.getPointAt(attT);
    const tan = parent.curve.getTangentAt(attT).normalize();
    const dir = tan
      .clone()
      .add(new THREE.Vector3((rng() - 0.5) * 1.55, (rng() - 0.35) * 1.25, (rng() - 0.5) * 1.3))
      .normalize();
    const len = 1.1 + rng() * 2.1;
    const curve = new THREE.CatmullRomCurve3([
      origin.clone(),
      origin.clone().addScaledVector(dir, len * 0.54),
      origin.clone().addScaledVector(dir, len),
    ]);

    const parentAttG = parent.gStart + attT * (parent.gEnd - parent.gStart);
    const gStart = Math.min(0.86, parentAttG);
    const gEnd = Math.min(1.0, gStart + 0.1 + rng() * 0.05);

    fineBatch.addStrand({
      curve,
      segments: Math.max(4, Math.round(b.fineSegs * 0.62)),
      radialSegs: 3,
      startRadius: 0.015 + rng() * 0.008,
      endRadius: 0.006,
      distOffset: parent.distOffset + attT * parent.len,
      gStart,
      gEnd,
      ePhase: rng() * Math.PI * 2,
      eSpeed: 0.62 + rng() * 0.62,
      cVar: rng(),
      fadeEnd: 1.0,
      seed: i * 0.9,
    });
  }

  // ---- 6. Build merged geometries & exact Box3 ----
  const trunkGeo = trunkBatch.buildGeometry();
  const branchGeo = branchBatch.buildGeometry();
  const fineGeo = fineBatch.buildGeometry();

  const bounds = new THREE.Box3();
  if (trunkGeo.boundingBox) bounds.union(trunkGeo.boundingBox);
  if (branchGeo.boundingBox) bounds.union(branchGeo.boundingBox);
  if (fineGeo.boundingBox) bounds.union(fineGeo.boundingBox);

  // ---- 7. Pre-sampled path-following particles ----
  const pPos = new Float32Array(b.pathParticles * 3);
  const pSize = new Float32Array(b.pathParticles);
  const pSeed = new Float32Array(b.pathParticles);
  const pGStart = new Float32Array(b.pathParticles);

  for (let i = 0; i < b.pathParticles; i++) {
    const src = particleCurves[i % particleCurves.length];
    const u = rng();
    const pt = src.curve.getPointAt(u);
    pPos[i * 3] = pt.x;
    pPos[i * 3 + 1] = pt.y;
    pPos[i * 3 + 2] = pt.z;
    pSize[i] = 0.85 + Math.pow(rng(), 2.2) * 1.9;
    pSeed[i] = rng() * 100.0;
    pGStart[i] = src.gStart + u * (src.gEnd - src.gStart);
  }

  // ---- 8. Ambient temporal dust ----
  const dPos = new Float32Array(b.ambientDust * 3);
  const dSize = new Float32Array(b.ambientDust);
  const dSeed = new Float32Array(b.ambientDust);
  for (let i = 0; i < b.ambientDust; i++) {
    const r = 8 + rng() * 28;
    const th = rng() * Math.PI * 2;
    dPos[i * 3] = Math.cos(th) * r;
    dPos[i * 3 + 1] = -10 + rng() * 38;
    dPos[i * 3 + 2] = Math.sin(th) * r * 0.78;
    dSize[i] = 0.75 + rng() * 1.7;
    dSeed[i] = rng() * 100.0;
  }

  return {
    trunkGeo,
    branchGeo,
    fineGeo,
    bounds,
    pathParticles: { positions: pPos, sizes: pSize, seeds: pSeed, gStarts: pGStart },
    ambientDust: { positions: dPos, sizes: dSize, seeds: dSeed },
    starCount: b.distantStars,
    midStarCount: b.midStars,
  };
}

export function buildYggdrasilStars(count, rMin = 66, rMax = 122, seed = 314159) {
  const rng = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = rMin + rng() * (rMax - rMin);
    const th = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(th);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(th);
    sizes[i] = 0.65 + Math.pow(rng(), 2.0) * 1.65;

    const tint = rng();
    if (tint < 0.6) c.set("#DCE6F5");
    else if (tint < 0.86) c.set("#B8C9BB");
    else c.set("#E1FFCD");
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  return { positions, sizes, colors };
}
