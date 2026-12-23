// Native dimensions of public/images/characters/nightcrawler/background.webp
export const CATHEDRAL_BG_WIDTH = 1024;
export const CATHEDRAL_BG_HEIGHT = 768;

// Native aspect ratio of render.webp (899x1083) for exact smoke bounds.
export const NIGHTCRAWLER_RENDER_ASPECT = 899 / 1083;

// Normalized bottom padding inside render.webp (899x1083) so boots sit flush on stone floor.
export const NIGHTCRAWLER_FOOT_PADDING = 0.034;

// Believable architectural floor/platform destinations validated against background.webp.
// All desktop destinations stay clear of:
// - left copy column (x < 0.46)
// - top navbar (y < 0.16)
// - bottom credits rail (y > 0.87)
// - vertical walls, hanging points, and narrow ledges
export const NIGHTCRAWLER_DESTINATIONS = [
  {
    id: "origin",
    label: "Cathedral Floor",
    ariaLabel: "Return to original position on the cathedral floor",
    chainAriaLabel: "Cathedral Floor",
    isOrigin: true,
    nx: 0.69,
    ny: 0.845,
    mobile: { xPct: 66, yPct: 92, scale: 1.0 },
    scale: 1.0,
    depth: "foreground",
    smokeScale: 1.0,
    shadow: { width: 0.92, height: 0.88, opacity: 0.9 },
    // Clean localized moonlight lift — no heavy purple sticker outline.
    lighting:
      "brightness(1.18) contrast(1.04) saturate(1.04) drop-shadow(0 -1px 2px rgba(203, 213, 225, 0.16))",
    availableOnMobile: true,
  },
  {
    id: "central-nave",
    label: "Central Nave",
    ariaLabel: "Teleport to the moonlit central nave",
    chainAriaLabel: "Central Nave",
    nx: 0.54,
    ny: 0.775,
    mobile: { xPct: 48, yPct: 79, scale: 0.78 },
    scale: 0.78,
    depth: "midground",
    smokeScale: 0.78,
    shadow: { width: 0.74, height: 0.68, opacity: 0.72 },
    lighting:
      "brightness(1.24) contrast(1.0) saturate(1.02) drop-shadow(0 -1.5px 3px rgba(203, 213, 225, 0.22))",
    availableOnMobile: true,
  },
  {
    id: "altar-steps",
    label: "Sanctuary Steps",
    ariaLabel: "Teleport to the distant sanctuary steps",
    chainAriaLabel: "Sanctuary Steps",
    nx: 0.51,
    ny: 0.705,
    mobile: { xPct: 30, yPct: 69, scale: 0.58 },
    scale: 0.56,
    depth: "background",
    smokeScale: 0.56,
    shadow: { width: 0.56, height: 0.5, opacity: 0.5 },
    lighting:
      "brightness(1.14) contrast(0.92) saturate(0.86) drop-shadow(0 -1px 3px rgba(203, 213, 225, 0.24))",
    availableOnMobile: true,
  },
  {
    id: "east-colonnade",
    label: "East Colonnade",
    ariaLabel: "Teleport to the shadowed east colonnade",
    chainAriaLabel: "East Colonnade",
    nx: 0.745,
    ny: 0.745,
    mobile: { xPct: 79, yPct: 74, scale: 0.68 },
    scale: 0.72,
    depth: "midground",
    smokeScale: 0.72,
    shadow: { width: 0.68, height: 0.62, opacity: 0.66 },
    lighting:
      "brightness(1.08) contrast(1.06) saturate(0.94) drop-shadow(1px 0 2px rgba(198, 172, 124, 0.14))",
    availableOnMobile: true,
  },
  {
    id: "right-aisle",
    label: "Right Aisle",
    ariaLabel: "Teleport to the open right cathedral aisle",
    chainAriaLabel: "Right Aisle",
    nx: 0.85,
    ny: 0.825,
    mobile: { xPct: 84, yPct: 89, scale: 0.9 },
    scale: 0.92,
    depth: "foreground",
    smokeScale: 0.92,
    shadow: { width: 0.86, height: 0.8, opacity: 0.82 },
    lighting:
      "brightness(1.12) contrast(1.06) saturate(0.96) drop-shadow(-1px 0 2px rgba(203, 213, 225, 0.14))",
    availableOnMobile: false,
  },
];

export const ORIGIN_DESTINATION_ID = "origin";
export const SHADOW_CHAIN_MIN = 3;
export const SHADOW_CHAIN_MAX = 5;

export function getDestinationById(id) {
  return (
    NIGHTCRAWLER_DESTINATIONS.find((dest) => dest.id === id) ||
    NIGHTCRAWLER_DESTINATIONS[0]
  );
}

/**
 * Converts normalized background image coordinates (nx, ny in [0, 1]) into
 * stage-relative pixel coordinates accounting for `background-size: cover`
 * with `background-position: center bottom`.
 */
export function mapBackgroundToStage(
  nx,
  ny,
  stageWidth,
  stageHeight,
  imgWidth = CATHEDRAL_BG_WIDTH,
  imgHeight = CATHEDRAL_BG_HEIGHT
) {
  if (!stageWidth || !stageHeight) return { x: 0, y: 0, visible: false };

  const imgRatio = imgWidth / imgHeight;
  const stageRatio = stageWidth / stageHeight;

  let renderW;
  let renderH;
  if (stageRatio > imgRatio) {
    renderW = stageWidth;
    renderH = stageWidth / imgRatio;
  } else {
    renderH = stageHeight;
    renderW = stageHeight * imgRatio;
  }

  // `center bottom`: centered horizontally, pinned to bottom vertically.
  const offsetX = (stageWidth - renderW) / 2;
  const offsetY = stageHeight - renderH;

  const x = offsetX + nx * renderW;
  const y = offsetY + ny * renderH;
  const visible = x >= 24 && x <= stageWidth - 24 && y >= 64 && y <= stageHeight - 24;

  return { x, y, visible };
}

/**
 * Computes responsive destination layout metrics in stage pixel coordinates.
 * Filters out destinations cropped outside safe viewport boundaries.
 */
export function computeStageDestinations(stageWidth, stageHeight, baseFigureHeight) {
  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 900;
  const safeMinX = isMobile ? 42 : isTablet ? stageWidth * 0.48 : Math.min(stageWidth * 0.46, 620);
  const safeMaxX = isMobile ? stageWidth - 36 : stageWidth - 52;
  const safeMinY = isMobile ? 140 : 120;
  const safeMaxY = isMobile
    ? Math.max(400, Math.min(stageHeight * 0.56, 560))
    : stageHeight - (isTablet ? 156 : 122);

  // Mobile uses the dedicated art-band bounds (matches CharacterShowcase.module.css).
  const mobileArtTop = 90;
  const mobileArtHeight = Math.max(310, Math.min(stageWidth * 1.15, 510));

  const results = {};

  for (const dest of NIGHTCRAWLER_DESTINATIONS) {
    if (isMobile && !dest.availableOnMobile) continue;

    let x;
    let y;
    let scale = dest.scale;

    if (isMobile) {
      x = (dest.mobile.xPct / 100) * stageWidth;
      y = mobileArtTop + (dest.mobile.yPct / 100) * mobileArtHeight;
      scale = dest.mobile.scale;
    } else {
      const mapped = mapBackgroundToStage(dest.nx, dest.ny, stageWidth, stageHeight);
      x = mapped.x;
      y = mapped.y;

      // Clamp origin strictly inside safe zone so default resting view never hides.
      if (dest.isOrigin) {
        x = Math.max(safeMinX, Math.min(safeMaxX, stageWidth * (isTablet ? 0.73 : 0.69)));
        y = Math.max(safeMinY, Math.min(safeMaxY, y));
      } else {
        if (!mapped.visible || x < safeMinX || x > safeMaxX || y < safeMinY || y > safeMaxY) {
          continue;
        }
      }
    }

    const figureHeight = baseFigureHeight * scale;
    const figureWidth = figureHeight * NIGHTCRAWLER_RENDER_ASPECT;
    // Center of Nightcrawler's silhouette (above ground anchor `y`).
    const smokeCenterY = y - figureHeight * 0.48;

    results[dest.id] = {
      ...dest,
      x,
      y,
      scale,
      figureWidth,
      figureHeight,
      smokeCenterY,
      // Shadow dimensions hug Nightcrawler's boots tightly based on perspective scale.
      shadowWidth: Math.min(stageWidth * 0.28, figureWidth * 0.72) * (dest.shadow.width / dest.scale),
      shadowHeight: (isMobile ? 22 : 34) * dest.shadow.height,
    };
  }

  return results;
}

