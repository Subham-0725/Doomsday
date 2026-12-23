import * as THREE from "three";

// Deterministic predefined Temporal Archive configuration.
// Represents four major realities + 16 unnamed secondary possibilities (zero Math.random).

export const MAJOR_REALITIES = [
  {
    id: "earth-616",
    designation: "REALITY DESIGNATION / 616",
    name: "EARTH-616",
    title: "THE AVENGERS",
    description:
      "A universe shaped by extraordinary heroes, the Infinity Stones and the battle against Thanos.",
    isReference: true,
    originT: 0,
    targetY: 0.0,
    depth: 0.0,
    labelT: 0.84,
    labelSide: "above",
    revealStart: 0.55,
    revealDuration: 1.25,
    seed: 11,
  },
  {
    id: "earth-828",
    designation: "REALITY DESIGNATION / 828",
    name: "EARTH-828",
    title: "A FANTASTIC TOMORROW",
    description:
      "A retro-futuristic reality where scientific discovery and exploration define humanity's future.",
    isReference: false,
    originT: 0.24,
    targetY: 3.15,
    depth: -0.55,
    labelT: 0.72,
    labelSide: "above",
    revealStart: 1.75,
    revealDuration: 0.95,
    seed: 37,
  },
  {
    id: "earth-10005",
    designation: "REALITY DESIGNATION / 10005",
    name: "EARTH-10005",
    title: "THE MUTANT LEGACY",
    description:
      "A world transformed by mutant evolution and the struggle for coexistence.",
    isReference: false,
    originT: 0.44,
    targetY: 1.55,
    depth: 0.48,
    labelT: 0.76,
    labelSide: "above",
    revealStart: 2.05,
    revealDuration: 0.95,
    seed: 73,
  },
  {
    id: "earth-838",
    designation: "REALITY DESIGNATION / 838",
    name: "EARTH-838",
    title: "THE ALTERNATE ORDER",
    description:
      "An alternate reality shaped by the collective authority of the Illuminati.",
    isReference: false,
    originT: 0.34,
    targetY: -2.45,
    depth: -0.35,
    labelT: 0.74,
    labelSide: "below",
    revealStart: 2.32,
    revealDuration: 0.95,
    seed: 109,
  },
];

// Deterministic secondary unnamed timelines creating Multiversal scale & depth.
export const SECONDARY_TIMELINES = [
  { id: "sec-01", parent: "earth-616", originT: 0.14, dy: 2.05, depth: -1.1, len: 0.62, r: 0.018, delay: 3.05, seed: 201 },
  { id: "sec-02", parent: "earth-616", originT: 0.19, dy: -1.85, depth: -0.9, len: 0.58, r: 0.018, delay: 3.12, seed: 202 },
  { id: "sec-03", parent: "earth-616", originT: 0.28, dy: -3.25, depth: -1.4, len: 0.74, r: 0.016, delay: 3.2, seed: 203 },
  { id: "sec-04", parent: "earth-616", originT: 0.39, dy: 3.9, depth: -1.3, len: 0.68, r: 0.015, delay: 3.28, seed: 204 },
  { id: "sec-05", parent: "earth-616", originT: 0.52, dy: -1.45, depth: 0.85, len: 0.56, r: 0.02, delay: 3.35, seed: 205 },
  { id: "sec-06", parent: "earth-616", originT: 0.58, dy: 2.55, depth: -1.0, len: 0.55, r: 0.016, delay: 3.42, seed: 206 },
  { id: "sec-07", parent: "earth-616", originT: 0.64, dy: -2.95, depth: 0.65, len: 0.48, r: 0.017, delay: 3.5, seed: 207 },
  { id: "sec-08", parent: "earth-616", originT: 0.72, dy: 1.05, depth: -0.8, len: 0.44, r: 0.015, delay: 3.56, seed: 208 },
  { id: "sec-09", parent: "earth-828", originT: 0.36, dy: 1.25, depth: -0.9, len: 0.46, r: 0.014, delay: 3.64, seed: 209 },
  { id: "sec-10", parent: "earth-828", originT: 0.54, dy: -0.85, depth: -0.7, len: 0.4, r: 0.014, delay: 3.72, seed: 210 },
  { id: "sec-11", parent: "earth-10005", originT: 0.42, dy: 1.05, depth: 0.9, len: 0.42, r: 0.015, delay: 3.78, seed: 211 },
  { id: "sec-12", parent: "earth-10005", originT: 0.6, dy: -0.75, depth: 0.65, len: 0.38, r: 0.014, delay: 3.86, seed: 212 },
  { id: "sec-13", parent: "earth-838", originT: 0.38, dy: -1.35, depth: -0.95, len: 0.48, r: 0.015, delay: 3.92, seed: 213 },
  { id: "sec-14", parent: "earth-838", originT: 0.58, dy: 0.92, depth: -0.7, len: 0.42, r: 0.014, delay: 4.0, seed: 214 },
  { id: "sec-15", parent: "earth-616", originT: 0.48, dy: 4.15, depth: -1.8, len: 0.52, r: 0.013, delay: 4.06, seed: 215 },
  { id: "sec-16", parent: "earth-616", originT: 0.67, dy: -3.7, depth: -1.6, len: 0.46, r: 0.013, delay: 4.14, seed: 216 },
];

export function buildArchiveCurves(isMobile = false) {
  const referencePoints = [
    new THREE.Vector3(-12.5, 0.0, 0.0),
    new THREE.Vector3(-8.2, 0.14, 0.08),
    new THREE.Vector3(-4.0, -0.09, 0.12),
    new THREE.Vector3(0.0, 0.11, -0.06),
    new THREE.Vector3(4.2, -0.06, 0.08),
    new THREE.Vector3(8.4, 0.12, 0.02),
    new THREE.Vector3(12.5, 0.0, 0.0),
  ];
  const refCurve = new THREE.CatmullRomCurve3(referencePoints, false, "centripetal");
  const curveMap = { "earth-616": refCurve };

  const majorCurves = MAJOR_REALITIES.map((r) => {
    if (r.isReference) {
      return { ...r, curve: refCurve, length: refCurve.getLength() };
    }
    const origin = refCurve.getPointAt(r.originT);
    const tangent = refCurve.getTangentAt(r.originT).normalize();
    const endX = 12.2;
    const span = endX - origin.x;

    const pts = [
      origin.clone(),
      origin.clone().addScaledVector(tangent, 1.1),
      new THREE.Vector3(origin.x + span * 0.28, r.targetY * 0.42, r.depth * 0.35),
      new THREE.Vector3(origin.x + span * 0.62, r.targetY * 0.88, r.depth * 0.82),
      new THREE.Vector3(endX, r.targetY, r.depth),
    ];
    const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    curveMap[r.id] = c;
    return { ...r, curve: c, length: c.getLength() };
  });

  const secList = isMobile ? SECONDARY_TIMELINES.slice(0, 8) : SECONDARY_TIMELINES;
  const secondaryCurves = secList.map((s) => {
    const parentCurve = curveMap[s.parent] || refCurve;
    const origin = parentCurve.getPointAt(s.originT);
    const tangent = parentCurve.getTangentAt(s.originT).normalize();
    const span = Math.max(3.2, (12.4 - origin.x) * s.len);

    const pts = [
      origin.clone(),
      origin.clone().addScaledVector(tangent, 0.75),
      new THREE.Vector3(origin.x + span * 0.42, origin.y + s.dy * 0.48, s.depth * 0.5),
      new THREE.Vector3(origin.x + span * 0.78, origin.y + s.dy * 0.88, s.depth * 0.88),
      new THREE.Vector3(Math.min(12.6, origin.x + span), origin.y + s.dy, s.depth),
    ];
    const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    return { ...s, curve: c, length: c.getLength() };
  });

  return { majorCurves, secondaryCurves, refCurve };
}
