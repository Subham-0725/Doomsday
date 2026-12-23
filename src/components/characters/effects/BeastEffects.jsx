"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./BeastEffects.module.css";

// Mathematically consistent 3D DNA double helix configuration (32 base pairs desktop).
// Cleanly prepared with stable indices & region IDs for future Phase 2 interactivity.
const BASE_PAIR_COUNT = 32;
const HELIX_SVG_W = 420;
const HELIX_SVG_H = 740;
const HELIX_CX = HELIX_SVG_W / 2;
const HELIX_RADIUS = 132;
const HELIX_TOP = 42;
const HELIX_SPAN = HELIX_SVG_H - 84;
const HELIX_TURNS = 2.15;
const FULL_ROTATION_SEC = 24;

const REGIONS = ["x-gene", "adaptation", "phenotype", "cellular"];

// Deterministic seeded ambient molecular particles (24 desktop / 16 tablet / 10 mobile).
const PARTICLES = [
  { x: 48, y: 18, size: 3.5, dur: 6.2, delay: 0.2, dx: 8, dy: -20, kind: "teal" },
  { x: 57, y: 28, size: 2.5, dur: 5.6, delay: 0.8, dx: -10, dy: -16, kind: "silver" },
  { x: 78, y: 22, size: 3, dur: 6.6, delay: 1.4, dx: 6, dy: -24, kind: "amber" },
  { x: 86, y: 34, size: 2.5, dur: 5.8, delay: 0.5, dx: -8, dy: -18, kind: "teal" },
  { x: 52, y: 46, size: 3, dur: 6.4, delay: 1.1, dx: 9, dy: -22, kind: "teal" },
  { x: 82, y: 50, size: 2.5, dur: 5.4, delay: 0.7, dx: -7, dy: -16, kind: "silver" },
  { x: 64, y: 62, size: 3, dur: 6.8, delay: 1.7, dx: 7, dy: -20, kind: "amber" },
  { x: 89, y: 64, size: 2.5, dur: 6.0, delay: 0.3, dx: -9, dy: -18, kind: "teal" },
  { x: 50, y: 74, size: 2, dur: 6.5, delay: 1.3, dx: 6, dy: -14, kind: "silver" },
  { x: 74, y: 78, size: 3, dur: 5.9, delay: 0.9, dx: -6, dy: -22, kind: "teal" },
  // 11–16 (hidden on mobile)
  { x: 45, y: 36, size: 2, dur: 6.3, delay: 1.5, dx: 8, dy: -16, kind: "teal" },
  { x: 92, y: 26, size: 2.5, dur: 5.7, delay: 0.6, dx: -7, dy: -18, kind: "amber" },
  { x: 44, y: 58, size: 2.5, dur: 6.7, delay: 1.9, dx: 7, dy: -14, kind: "silver" },
  { x: 90, y: 72, size: 2, dur: 5.5, delay: 1.1, dx: -8, dy: -20, kind: "teal" },
  { x: 61, y: 12, size: 2, dur: 6.1, delay: 0.4, dx: 5, dy: -14, kind: "teal" },
  { x: 79, y: 84, size: 2.5, dur: 6.4, delay: 1.8, dx: -6, dy: -16, kind: "silver" },
  // 17–24 (desktop only)
  { x: 40, y: 24, size: 2, dur: 7.0, delay: 0.9, dx: 6, dy: -16, kind: "teal" },
  { x: 95, y: 40, size: 2, dur: 6.2, delay: 1.4, dx: -8, dy: -18, kind: "silver" },
  { x: 47, y: 82, size: 2.5, dur: 5.8, delay: 0.2, dx: 8, dy: -16, kind: "amber" },
  { x: 93, y: 79, size: 2, dur: 6.6, delay: 1.6, dx: -5, dy: -14, kind: "teal" },
  { x: 38, y: 48, size: 2, dur: 6.4, delay: 1.0, dx: 7, dy: -14, kind: "silver" },
  { x: 56, y: 86, size: 2, dur: 6.0, delay: 2.0, dx: -6, dy: -18, kind: "teal" },
  { x: 84, y: 14, size: 2, dur: 6.3, delay: 0.7, dx: 5, dy: -12, kind: "amber" },
  { x: 70, y: 34, size: 2.5, dur: 5.6, delay: 1.5, dx: -7, dy: -20, kind: "teal" },
];

const LAB_INDICATORS = [
  { left: "58%", top: "42%", amber: false },
  { left: "82%", top: "38%", amber: true },
  { left: "90%", top: "55%", amber: false },
  { left: "63%", top: "54%", amber: true },
];

// Deterministic base-pair static metadata.
const BASE_PAIRS = Array.from({ length: BASE_PAIR_COUNT }, (_, i) => {
  const t = i / (BASE_PAIR_COUNT - 1);
  return {
    id: i,
    t,
    y: HELIX_TOP + t * HELIX_SPAN,
    region: REGIONS[Math.min(REGIONS.length - 1, Math.floor(t * REGIONS.length))],
    amberAccent: i % 4 === 1 || i % 7 === 0,
  };
});

function buildHelixFrame(phase, nodeARefs, nodeBRefs, rungRefs, strandAPath, strandBPath) {
  let dA = "";
  let dB = "";

  for (let i = 0; i < BASE_PAIR_COUNT; i += 1) {
    const bp = BASE_PAIRS[i];
    const angle = bp.t * Math.PI * 2 * HELIX_TURNS + phase;
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);

    // Strand A (0°) and Strand B (180°) with gentle perspective depth projection.
    const xA = HELIX_CX + sinA * HELIX_RADIUS * (0.86 + cosA * 0.14);
    const xB = HELIX_CX - sinA * HELIX_RADIUS * (0.86 - cosA * 0.14);
    const zA = cosA; // -1 (back) .. +1 (front)
    const zB = -cosA;

    const cmd = i === 0 ? "M" : "L";
    dA += `${cmd} ${xA.toFixed(1)} ${bp.y.toFixed(1)} `;
    dB += `${cmd} ${xB.toFixed(1)} ${bp.y.toFixed(1)} `;

    const nA = nodeARefs[i];
    if (nA) {
      const rA = 4.2 + (zA + 1) * 2.4;
      const opA = 0.28 + (zA + 1) * 0.34;
      nA.setAttribute("cx", xA.toFixed(1));
      nA.setAttribute("cy", bp.y.toFixed(1));
      nA.setAttribute("r", rA.toFixed(1));
      nA.setAttribute("opacity", opA.toFixed(2));
    }

    const nB = nodeBRefs[i];
    if (nB) {
      const rB = 4.0 + (zB + 1) * 2.3;
      const opB = 0.26 + (zB + 1) * 0.32;
      nB.setAttribute("cx", xB.toFixed(1));
      nB.setAttribute("cy", bp.y.toFixed(1));
      nB.setAttribute("r", rB.toFixed(1));
      nB.setAttribute("opacity", opB.toFixed(2));
    }

    const rung = rungRefs[i];
    if (rung) {
      const avgDepth = 0.22 + (1 - Math.abs(sinA)) * 0.28;
      rung.setAttribute("x1", xA.toFixed(1));
      rung.setAttribute("y1", bp.y.toFixed(1));
      rung.setAttribute("x2", xB.toFixed(1));
      rung.setAttribute("y2", bp.y.toFixed(1));
      rung.setAttribute("opacity", avgDepth.toFixed(2));
    }
  }

  if (strandAPath) strandAPath.setAttribute("d", dA);
  if (strandBPath) strandBPath.setAttribute("d", dB);
}

export default function BeastEffects() {
  const rootRef = useRef(null);
  const posterRef = useRef(null);
  const helixStageRef = useRef(null);
  const strandARef = useRef(null);
  const strandBRef = useRef(null);
  const nodeARefs = useRef([]);
  const nodeBRefs = useRef([]);
  const rungRefs = useRef([]);
  const scanBandRef = useRef(null);
  const particleRefs = useRef([]);
  const indicatorRefs = useRef([]);

  // Cleanly separated rotation state for future Phase 2 user-controlled DNA rotation.
  const rotationRef = useRef({ phase: 0 });

  // Initial static helix geometry on mount (also serves reduced-motion users).
  useEffect(() => {
    buildHelixFrame(
      rotationRef.current.phase,
      nodeARefs.current,
      nodeBRefs.current,
      rungRefs.current,
      strandARef.current,
      strandBRef.current
    );
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    posterRef.current = root.closest("section");

    const nodeA = nodeARefs.current.slice();
    const nodeB = nodeBRefs.current.slice();
    const rungs = rungRefs.current.slice();
    const particles = particleRefs.current.slice();
    const indicators = indicatorRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Scene 01–02: Coordinated Evolution of Genius laboratory & genome entrance
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (helixStageRef.current) {
        entranceTl.fromTo(
          helixStageRef.current,
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.95 },
          0.08
        );
      }

      // Single coordinated ticker driving the 3D DNA rotation (zero per-frame React state!).
      let visible = true;
      const updateRotation = (_time, deltaMs) => {
        if (!visible || document.hidden) return;
        const deltaSec = Math.min(0.05, (deltaMs || 16) / 1000);
        rotationRef.current.phase += (Math.PI * 2 * deltaSec) / FULL_ROTATION_SEC;
        buildHelixFrame(
          rotationRef.current.phase,
          nodeA,
          nodeB,
          rungs,
          strandARef.current,
          strandBRef.current
        );
      };
      gsap.ticker.add(updateRotation);

      // Occasional vertical molecular scanning pulse + subtle heading resonance
      const scanTl = gsap.timeline({ repeat: -1, repeatDelay: 5.5, delay: 1.8 });
      if (scanBandRef.current) {
        scanTl
          .fromTo(
            scanBandRef.current,
            { top: "6%", opacity: 0 },
            { opacity: 0.9, duration: 0.28, ease: "power2.out" },
            0
          )
          .to(
            scanBandRef.current,
            { top: "82%", duration: 1.85, ease: "sine.inOut" },
            0
          )
          .to(scanBandRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" }, 1.6);

        const scanVar = { val: 0 };
        scanTl.to(
          scanVar,
          {
            val: 1,
            duration: 0.8,
            ease: "sine.out",
            onUpdate: () => {
              posterRef.current?.style.setProperty("--beast-scan", scanVar.val.toFixed(3));
            },
          },
          0.2
        );
        scanTl.to(
          scanVar,
          {
            val: 0,
            duration: 0.9,
            ease: "sine.in",
            onUpdate: () => {
              posterRef.current?.style.setProperty("--beast-scan", scanVar.val.toFixed(3));
            },
          },
          1.0
        );
      }

      const ambientTweens = [];

      particles.forEach((el, idx) => {
        if (!el) return;
        const p = PARTICLES[idx];
        if (!p) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.14, x: 0, y: 0 },
            {
              opacity: p.kind === "amber" ? 0.68 : 0.76,
              x: p.dx,
              y: p.dy,
              duration: p.dur,
              delay: p.delay,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      });

      indicators.forEach((el, idx) => {
        if (!el) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.25, scale: 0.9 },
            {
              opacity: 0.92,
              scale: 1.15,
              duration: 2.8 + idx * 0.7,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      });

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        const paused = !visible || document.hidden;
        entranceTl.paused(paused);
        scanTl.paused(paused);
        ambientTweens.forEach((tw) => tw.paused(paused));
      });
      observer.observe(root);

      const onVisibility = () => {
        const paused = !visible || document.hidden;
        entranceTl.paused(paused);
        scanTl.paused(paused);
        ambientTweens.forEach((tw) => tw.paused(paused));
      };
      document.addEventListener("visibilitychange", onVisibility);

      return () => {
        gsap.ticker.remove(updateRotation);
        observer.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        entranceTl.kill();
        scanTl.kill();
        ambientTweens.forEach((tw) => tw.kill());
        posterRef.current?.style.removeProperty("--beast-scan");
      };
    });

    return () => {
      media.revert();
      posterRef.current?.style.removeProperty("--beast-scan");
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.wrapper} aria-hidden="true">
      {/* Moody deep-ocean/teal architectural grade over laboratory background */}
      <div className={styles.labAtmosphere} />

      {/* Subtle pulsing lab equipment indicators */}
      {LAB_INDICATORS.map((ind, idx) => (
        <span
          key={`lab-ind-${idx}`}
          ref={(el) => {
            indicatorRefs.current[idx] = el;
          }}
          className={`${styles.labIndicator} ${ind.amber ? styles.indicatorAmber : styles.indicatorTeal}`}
          style={{ left: ind.left, top: ind.top }}
        />
      ))}

      {/* THE MUTANT GENOME — monumental rotating 3D DNA double helix */}
      <div ref={helixStageRef} className={styles.helixStage} data-depth="-2">
        <svg
          viewBox={`0 0 ${HELIX_SVG_W} ${HELIX_SVG_H}`}
          fill="none"
          className={styles.helixSvg}
          data-genome-helix="true"
        >
          <defs>
            <linearGradient id="beast-strand-teal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#0D9488" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#164E80" stopOpacity="0.52" />
            </linearGradient>
            <linearGradient id="beast-strand-amber" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.78" />
              <stop offset="48%" stopColor="#D97706" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Base-pair connecting rungs */}
          {BASE_PAIRS.map((bp, i) => (
            <line
              key={`rung-${bp.id}`}
              ref={(el) => {
                rungRefs.current[i] = el;
              }}
              data-region={bp.region}
              data-node-id={`bp-${bp.id}`}
              x1={HELIX_CX}
              y1={bp.y}
              x2={HELIX_CX}
              y2={bp.y}
              stroke={bp.amberAccent ? "#FBBF24" : "#67E8F9"}
              strokeWidth={bp.amberAccent ? "1.6" : "1.15"}
              strokeLinecap="round"
              opacity="0.34"
            />
          ))}

          {/* Coherent opposing molecular backbones (0° and 180° phase) */}
          <path
            ref={strandARef}
            stroke="url(#beast-strand-teal)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <path
            ref={strandBRef}
            stroke="url(#beast-strand-amber)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.64"
          />

          {/* Glass-like molecular nodes */}
          {BASE_PAIRS.map((bp, i) => (
            <circle
              key={`nA-${bp.id}`}
              ref={(el) => {
                nodeARefs.current[i] = el;
              }}
              data-region={bp.region}
              data-node-id={`a-${bp.id}`}
              cx={HELIX_CX}
              cy={bp.y}
              r="5"
              fill={bp.amberAccent ? "#FBBF24" : "#67E8F9"}
              stroke="#F2EEE4"
              strokeWidth="0.9"
              opacity="0.6"
            />
          ))}
          {BASE_PAIRS.map((bp, i) => (
            <circle
              key={`nB-${bp.id}`}
              ref={(el) => {
                nodeBRefs.current[i] = el;
              }}
              data-region={bp.region}
              data-node-id={`b-${bp.id}`}
              cx={HELIX_CX}
              cy={bp.y}
              r="4.6"
              fill={bp.amberAccent ? "#D97706" : "#CBD5E1"}
              stroke="#0D9488"
              strokeWidth="0.8"
              opacity="0.54"
            />
          ))}
        </svg>

        {/* Occasional vertical molecular scan sweep */}
        <div ref={scanBandRef} className={styles.scanBand} />
      </div>

      {/* Restrained fictional scientific annotations */}
      <div className={styles.annotations}>
        <div className={styles.annotation} style={{ left: "51%", top: "16%" }}>
          <span>X-Gene Research</span>
          <span className={styles.annotationLine} />
          <span className={styles.annotationDot} />
        </div>
        <div
          className={`${styles.annotation} ${styles.annotationAmber} ${styles.annotationDesktopOnly}`}
          style={{ left: "77%", top: "28%" }}
        >
          <span className={styles.annotationDot} />
          <span className={styles.annotationLine} />
          <span>Cellular Adaptation</span>
        </div>
        <div
          className={`${styles.annotation} ${styles.annotationDesktopOnly}`}
          style={{ left: "47%", top: "67%" }}
        >
          <span>Phenotype Analysis</span>
          <span className={styles.annotationLine} />
          <span className={styles.annotationDot} />
        </div>
      </div>

      {/* Grounded contact shadow beneath Beast */}
      <div className={styles.groundShadow} />

      {/* Sparse deterministic molecular particles */}
      <div className={styles.particles}>
        {PARTICLES.map((p, idx) => {
          const visClass =
            idx >= 16
              ? styles.particleTabletHide
              : idx >= 10
                ? styles.particleMobileHide
                : "";
          const kindClass =
            p.kind === "amber"
              ? styles.particleAmber
              : p.kind === "silver"
                ? styles.particleSilver
                : styles.particleTeal;
          return (
            <span
              key={`beast-p-${idx}`}
              ref={(el) => {
                particleRefs.current[idx] = el;
              }}
              className={`${styles.particle} ${kindClass} ${visClass}`}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
