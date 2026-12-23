"use client";

import { useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { MAJOR_REALITIES } from "./data/temporalArchive";
import styles from "./TVA.module.css";

const TemporalArchiveScene = dynamic(() => import("./TemporalArchiveScene"), {
  ssr: false,
});

// Ordered top-to-bottom in the dedicated right-side information column (zero overlap possible).
const ORDERED_REALITY_IDS = ["earth-828", "earth-10005", "earth-616", "earth-838"];
const ORDERED_REALITIES = ORDERED_REALITY_IDS.map((id) =>
  MAJOR_REALITIES.find((r) => r.id === id)
).filter(Boolean);

// Lightweight SVG fallback when WebGL is unavailable.
function ArchiveSvgFallback() {
  return (
    <svg
      viewBox="0 0 960 400"
      className={styles.svgFallback}
      aria-label="Predefined branching timelines of Earth-616, Earth-828, Earth-10005, and Earth-838"
    >
      <path d="M 40 200 C 300 192, 620 208, 920 200" fill="none" stroke="#FFF1C9" strokeWidth="3.2" />
      <path d="M 240 198 C 360 155, 560 72, 910 72" fill="none" stroke="#FFCC76" strokeWidth="2.1" />
      <path d="M 420 199 C 540 175, 680 132, 910 132" fill="none" stroke="#FFCC76" strokeWidth="2.1" />
      <path d="M 330 200 C 460 250, 620 318, 910 318" fill="none" stroke="#D58C32" strokeWidth="2.1" />
    </svg>
  );
}

// Non-interactive cinematic Temporal Archive with dynamic navbar safe area,
// separated protected right-side reality column, and pure-ref SVG connector lines.
export default function TVATerminal({
  webglOk,
  isMobile,
  reducedMotion,
  onReturnToChamber,
}) {
  const overlayRef = useRef(null);
  const bodyGridRef = useRef(null);
  const viewportRef = useRef(null);
  const cardRefs = useRef({});
  const lineRefs = useRef({});
  const dotRefs = useRef({});

  // Measure actual rendered global <header> height dynamically so archive never hides behind navbar.
  useEffect(() => {
    const syncNavbarOffset = () => {
      const overlay = overlayRef.current;
      const navbar = document.querySelector("header");
      if (!overlay) return;
      const navBottom = navbar ? Math.round(navbar.getBoundingClientRect().bottom) : 72;
      const gap = window.innerWidth < 680 ? 12 : window.innerWidth < 1024 ? 16 : 20;
      overlay.style.setProperty("--tva-nav-top", `${navBottom + gap}px`);
    };

    syncNavbarOffset();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncNavbarOffset) : null;
    const navbar = document.querySelector("header");
    if (ro && navbar) ro.observe(navbar);
    window.addEventListener("resize", syncNavbarOffset, { passive: true });
    return () => {
      window.removeEventListener("resize", syncNavbarOffset);
      ro?.disconnect();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onReturnToChamber?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onReturnToChamber]);

  // Ref-only SVG connector update bridging projected 3D anchor -> fixed right-column card center.
  // Never moves the card itself, so cards never jitter or overlap.
  const handleAnchorProject = useCallback((id, x, y, visible) => {
    const line = lineRefs.current[id];
    const dot = dotRefs.current[id];
    const card = cardRefs.current[id];
    const bodyGrid = bodyGridRef.current;
    const viewport = viewportRef.current;
    if (!line || !dot || !card || !bodyGrid || !viewport) return;

    if (!visible || window.innerWidth <= 960) {
      line.setAttribute("opacity", "0");
      dot.setAttribute("opacity", "0");
      return;
    }

    const gridRect = bodyGrid.getBoundingClientRect();
    const vpRect = viewport.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const ax = vpRect.left - gridRect.left + x;
    const ay = vpRect.top - gridRect.top + y;
    const bx = cardRect.left - gridRect.left;
    const by = cardRect.top - gridRect.top + cardRect.height * 0.5;
    const midX = bx - 22;

    dot.setAttribute("cx", ax.toFixed(1));
    dot.setAttribute("cy", ay.toFixed(1));
    dot.setAttribute("opacity", "0.95");

    line.setAttribute(
      "d",
      `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${midX.toFixed(1)} ${by.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`
    );
    line.setAttribute("opacity", "0.52");
  }, []);

  return (
    <div
      ref={overlayRef}
      className={styles.terminalOverlay}
      role="region"
      aria-label="TVA Temporal Archive — The Branches of Existence"
    >
      <div className={styles.archiveFrame}>
        {/* Header Bar — strictly below global navbar */}
        <header className={styles.termHeader}>
          <div className={styles.termTitleGroup}>
            <div className={styles.termMetaRow}>
              <span className={styles.termTag}>TVA // TEMPORAL ARCHIVE</span>
              <span className={styles.termSub}>MULTIVERSAL OBSERVATION SYSTEM</span>
            </div>
            <h2 className={`type-chapter-heading ${styles.archiveTitle}`}>
              THE BRANCHES OF EXISTENCE
            </h2>
            <p className={`type-narrative ${styles.archiveSubtitle}`}>
              Every possibility leads to another reality.
            </p>
          </div>
          <div className={`${styles.termStatus} ${styles.statusStable}`}>
            <span className={styles.statusDot} aria-hidden="true" />
            <span>ARCHIVE ONLINE</span>
          </div>
        </header>

        {/* Separated Visualization + Protected Reality Column */}
        <div ref={bodyGridRef} className={styles.archiveBodyGrid}>
          {/* Left: Full Three.js Timeline Viewport */}
          <div ref={viewportRef} className={styles.archiveViewport}>
            <div className={styles.archiveGridBg} aria-hidden="true" />
            <div className={styles.archiveCoreGlow} aria-hidden="true" />

            {webglOk ? (
              <TemporalArchiveScene
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                onAnchorProject={handleAnchorProject}
              />
            ) : (
              <ArchiveSvgFallback />
            )}

            {!reducedMotion && <div className={styles.crtScanlines} aria-hidden="true" />}
          </div>

          {/* Right: Dedicated vertical lane column (mathematically zero overlap) */}
          <aside className={styles.realityRail} aria-label="Observed alternate realities">
            {ORDERED_REALITIES.map((r) => (
              <article
                key={r.id}
                ref={(el) => {
                  if (el) cardRefs.current[r.id] = el;
                  else delete cardRefs.current[r.id];
                }}
                className={styles.realityCard}
              >
                <p className={styles.labelDesig}>{r.designation}</p>
                <h3 className={styles.labelName}>{r.name}</h3>
                <p className={styles.labelTitle}>{r.title}</p>
                <p className={styles.labelDesc}>{r.description}</p>
              </article>
            ))}
          </aside>

          {/* Lightweight SVG Connector Overlay (desktop only) */}
          <svg className={styles.connectorSvg} aria-hidden="true">
            {ORDERED_REALITIES.map((r) => (
              <g key={r.id}>
                <path
                  ref={(el) => {
                    if (el) lineRefs.current[r.id] = el;
                    else delete lineRefs.current[r.id];
                  }}
                  fill="none"
                  stroke="#D58C32"
                  strokeWidth="1"
                  opacity="0"
                />
                <circle
                  ref={(el) => {
                    if (el) dotRefs.current[r.id] = el;
                    else delete dotRefs.current[r.id];
                  }}
                  r="3.2"
                  fill="#FFCC76"
                  opacity="0"
                />
              </g>
            ))}
          </svg>
        </div>

        {/* Minimal Footer */}
        <footer className={styles.archiveFooter}>
          <span className={styles.flowLabel}>TEMPORAL FLOW / CONTINUOUS →</span>
          <button
            type="button"
            onClick={onReturnToChamber}
            className={styles.termBtnExit}
          >
            Return to Chamber
          </button>
        </footer>
      </div>
    </div>
  );
}
