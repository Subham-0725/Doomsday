import { EARTH_CONFIGS, RIFT_POSITION } from "../hero/earthConfigs";

const earthById = Object.fromEntries(EARTH_CONFIGS.map((e) => [e.id, e]));

// Desktop defaults match the existing Phase 2.3 Celestial Harmony composition identically.
export const DESKTOP_NEXUS_TARGET = [0.0, 0.85, -14.2];
export const DESKTOP_NEXUS_ORBIT = {
  theta: 0.0,
  phi: 1.5,
  radius: 30.5,
};

function makeDesktopPlacements() {
  const out = {};
  for (const cfg of EARTH_CONFIGS) {
    out[cfg.id] = {
      position: [...cfg.position],
      radius: cfg.radius,
      scale: 1,
      labelOffsetY: -(cfg.radius + 0.55),
    };
  }
  out["the-void"] = {
    position: [...RIFT_POSITION],
    radius: 3.4,
    scale: 1,
    riftScale: 1,
    labelOffsetY: -2.4,
  };
  return out;
}

const DESKTOP_LAYOUT = {
  profile: "desktop",
  isCompact: false,
  isPortrait: false,
  fov: 44,
  target: DESKTOP_NEXUS_TARGET,
  orbit: DESKTOP_NEXUS_ORBIT,
  minPhi: 0.62,
  maxPhi: 2.28,
  minRadius: 18,
  maxRadius: 42,
  labelClampX: 92,
  labelBottomReserve: 118,
  placements: makeDesktopPlacements(),
};

// Shared builder for portrait Cosmic Compass formations:
//   Earth-616 (upper-left)     Earth-828 (upper-right)
//               The Void (center anchor)
//   Earth-10005 (lower-left)   Earth-838 (lower-right)
function makePortraitCompass({
  profile,
  fov,
  orbitRadius,
  spreadX,
  topY,
  bottomY,
  voidY,
  earthScale,
  voidScale,
  labelOffsetPad,
  labelClampX,
  labelBottomReserve,
}) {
  const placements = {
    "earth-616": {
      position: [-spreadX, topY, -13.4],
      radius: earthById["earth-616"].radius * earthScale,
      scale: earthScale,
      labelOffsetY: -(earthById["earth-616"].radius * earthScale + labelOffsetPad),
    },
    "earth-828": {
      position: [spreadX, topY, -13.6],
      radius: earthById["earth-828"].radius * earthScale,
      scale: earthScale,
      labelOffsetY: -(earthById["earth-828"].radius * earthScale + labelOffsetPad),
    },
    "earth-10005": {
      position: [-spreadX, bottomY, -13.6],
      radius: earthById["earth-10005"].radius * earthScale,
      scale: earthScale,
      labelOffsetY: -(earthById["earth-10005"].radius * earthScale + labelOffsetPad),
    },
    "earth-838": {
      position: [spreadX, bottomY, -13.4],
      radius: earthById["earth-838"].radius * earthScale,
      scale: earthScale,
      labelOffsetY: -(earthById["earth-838"].radius * earthScale + labelOffsetPad),
    },
    "the-void": {
      position: [0.0, voidY, -15.6],
      radius: 3.4 * voidScale,
      scale: voidScale,
      riftScale: voidScale * 0.92,
      labelOffsetY: -(1.95 * voidScale + labelOffsetPad * 0.8),
    },
  };

  return {
    profile,
    isCompact: true,
    isPortrait: true,
    fov,
    target: [0.0, 0.25, -14.0],
    orbit: {
      theta: 0.0,
      phi: 1.54,
      radius: orbitRadius,
    },
    minPhi: 1.05,
    maxPhi: 1.98,
    minRadius: Math.max(18, orbitRadius * 0.78),
    maxRadius: orbitRadius * 1.28,
    labelClampX,
    labelBottomReserve,
    placements,
  };
}

// Compact horizontal Cosmic Compass for mobile landscape (short height, wide aspect).
function makeLandscapeCompass() {
  const earthScale = 0.76;
  const voidScale = 0.72;
  return {
    profile: "mobile-landscape",
    isCompact: true,
    isPortrait: false,
    fov: 48,
    target: [0.0, 0.35, -14.2],
    orbit: {
      theta: 0.0,
      phi: 1.52,
      radius: 26.5,
    },
    minPhi: 1.08,
    maxPhi: 1.94,
    minRadius: 20,
    maxRadius: 34,
    labelClampX: 72,
    labelBottomReserve: 96,
    placements: {
      "earth-616": {
        position: [-7.2, 2.2, -13.0],
        radius: earthById["earth-616"].radius * earthScale,
        scale: earthScale,
        labelOffsetY: -(earthById["earth-616"].radius * earthScale + 0.42),
      },
      "earth-828": {
        position: [7.2, 2.2, -13.2],
        radius: earthById["earth-828"].radius * earthScale,
        scale: earthScale,
        labelOffsetY: -(earthById["earth-828"].radius * earthScale + 0.42),
      },
      "earth-10005": {
        position: [-6.4, -2.8, -13.6],
        radius: earthById["earth-10005"].radius * earthScale,
        scale: earthScale,
        labelOffsetY: -(earthById["earth-10005"].radius * earthScale + 0.42),
      },
      "earth-838": {
        position: [6.4, -2.8, -13.4],
        radius: earthById["earth-838"].radius * earthScale,
        scale: earthScale,
        labelOffsetY: -(earthById["earth-838"].radius * earthScale + 0.42),
      },
      "the-void": {
        position: [0.0, -0.25, -16.8],
        radius: 3.4 * voidScale,
        scale: voidScale,
        riftScale: voidScale * 0.88,
        labelOffsetY: -(1.9 * voidScale + 0.36),
      },
    },
  };
}

/**
 * Resolve the single source of truth Nexus spatial profile from actual container dimensions.
 */
export function resolveNexusProfile(width, height) {
  const w = Math.max(width || 1280, 1);
  const h = Math.max(height || 720, 1);
  const isPortrait = h >= w;

  if (w >= 1024 && !isPortrait) {
    return "desktop";
  }
  if (!isPortrait && h <= 540) {
    return "mobile-landscape";
  }
  if (isPortrait && w >= 600) {
    return "tablet-portrait";
  }
  if (isPortrait && w >= 400) {
    return "large-mobile";
  }
  if (isPortrait && w >= 350) {
    return "standard-mobile";
  }
  if (isPortrait) {
    return "narrow-mobile";
  }
  // Small tablet landscape (e.g. 768x600 or 960x640)
  return "mobile-landscape";
}

export function getNexusLayout(profile) {
  switch (profile) {
    case "narrow-mobile":
      return makePortraitCompass({
        profile,
        fov: 56,
        orbitRadius: 27.6,
        spreadX: 3.15,
        topY: 4.35,
        bottomY: -4.85,
        voidY: -0.25,
        earthScale: 0.62,
        voidScale: 0.62,
        labelOffsetPad: 0.44,
        labelClampX: 60,
        labelBottomReserve: 142,
      });
    case "standard-mobile":
      return makePortraitCompass({
        profile,
        fov: 54,
        orbitRadius: 26.2,
        spreadX: 3.25,
        topY: 4.55,
        bottomY: -5.0,
        voidY: -0.25,
        earthScale: 0.66,
        voidScale: 0.68,
        labelOffsetPad: 0.46,
        labelClampX: 66,
        labelBottomReserve: 138,
      });
    case "large-mobile":
      return makePortraitCompass({
        profile,
        fov: 52,
        orbitRadius: 25.4,
        spreadX: 3.45,
        topY: 4.7,
        bottomY: -5.1,
        voidY: -0.2,
        earthScale: 0.7,
        voidScale: 0.72,
        labelOffsetPad: 0.46,
        labelClampX: 72,
        labelBottomReserve: 134,
      });
    case "tablet-portrait":
      return makePortraitCompass({
        profile,
        fov: 48,
        orbitRadius: 27.0,
        spreadX: 5.05,
        topY: 4.6,
        bottomY: -4.8,
        voidY: -0.1,
        earthScale: 0.84,
        voidScale: 0.86,
        labelOffsetPad: 0.5,
        labelClampX: 84,
        labelBottomReserve: 126,
      });
    case "mobile-landscape":
      return makeLandscapeCompass();
    case "desktop":
    default:
      return DESKTOP_LAYOUT;
  }
}

/**
 * Compute an aspect-ratio-aware orbit radius so every reality sphere + label margin
 * remains inside the visible frustum on arbitrary viewport ratios (320px–2560px).
 */
export function computeFittedOrbitRadius(layout, width, height) {
  if (!layout.isCompact) {
    return layout.orbit.radius;
  }

  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const aspect = w / h;
  const vFovRad = (layout.fov * Math.PI) / 180;
  const tanHalfV = Math.tan(vFovRad * 0.5);
  const tanHalfH = tanHalfV * aspect;

  // Measure horizontal & vertical extents relative to the layout target.
  const [, ty, tz] = layout.target;
  let maxDistX = layout.orbit.radius;
  let maxDistY = layout.orbit.radius;

  for (const [id, p] of Object.entries(layout.placements)) {
    const [, py, pz] = p.position;
    const zOffset = pz - tz; // negative if farther behind target
    const padX = id === "the-void" ? p.radius * 0.72 : p.radius * 1.48;
    const padTop = id === "the-void" ? p.radius * 0.78 : p.radius * 1.25;
    const padBottom = id === "the-void" ? p.radius * 0.95 : p.radius * 1.95;

    const reqHalfW = Math.abs(p.position[0]) + padX;
    const distForX = reqHalfW / Math.max(tanHalfH, 0.22) + zOffset;
    if (distForX > maxDistX) maxDistX = distForX;

    const reqTop = Math.max(0, py + padTop - ty);
    const reqBottom = Math.max(0, ty - (py - padBottom));
    // Account for header (~20% top) and controls (~18% bottom) on compact viewports
    const safeVFracTop = layout.isPortrait ? 0.66 : 0.64;
    const safeVFracBottom = layout.isPortrait ? 0.68 : 0.68;
    const distTop = reqTop / Math.max(tanHalfV * safeVFracTop, 0.2) + zOffset;
    const distBottom = reqBottom / Math.max(tanHalfV * safeVFracBottom, 0.2) + zOffset;
    if (distTop > maxDistY) maxDistY = distTop;
    if (distBottom > maxDistY) maxDistY = distBottom;
  }

  // Never pull absurdly far back or closer than base profile radius.
  const fitted = Math.max(layout.orbit.radius, maxDistX, maxDistY);
  return Math.min(fitted, layout.orbit.radius * 1.32);
}

/**
 * Derive subtle curved TimelineThread control points from active responsive placements.
 */
export function buildThreadDefs(layout) {
  const voidPos = layout.placements["the-void"].position;
  const defs = [
    { id: "earth-616", colorA: "#C6AC7C", colorB: "#10B981", speed: 0.22, archY: 0.55 },
    { id: "earth-828", colorA: "#C6AC7C", colorB: "#6FD4DF", speed: 0.2, archY: 0.5 },
    { id: "earth-10005", colorA: "#7C3AED", colorB: "#C6AC7C", speed: 0.24, archY: -0.4 },
    { id: "earth-838", colorA: "#10B981", colorB: "#C6AC7C", speed: 0.23, archY: -0.4 },
  ];

  return defs.map((d) => {
    const start = layout.placements[d.id].position;
    const lerp = (t, extraY = 0) => [
      start[0] + (voidPos[0] - start[0]) * t,
      start[1] + (voidPos[1] - start[1]) * t + extraY,
      start[2] + (voidPos[2] - start[2]) * t,
    ];
    return {
      id: `${d.id}-to-void`,
      points: [
        [...start],
        lerp(0.35, d.archY),
        lerp(0.7, d.archY * 0.35),
        [...voidPos],
      ],
      colorA: d.colorA,
      colorB: d.colorB,
      speed: d.speed,
    };
  });
}
