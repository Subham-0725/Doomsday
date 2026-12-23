"use client";

import { useMemo, useRef, useState } from "react";
import ProfessorXCerebroOverlay from "./ProfessorXCerebroOverlay";
import styles from "./ProfessorXEffects.module.css";

// Deterministic seeded generator so the spherical neural network stays identical across renders.
function seeded(i) {
  const x = Math.sin(i * 91.345 + 17.89) * 43758.5453;
  return x - Math.floor(x);
}

function buildCollectiveNetwork() {
  const cx = 280;
  const cy = 280;
  const count = 64;

  const nodes = Array.from({ length: count }, (_, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 132 + seeded(i + 1) * 96;
    const x = cx + r * Math.sin(phi) * Math.cos(theta);
    const y = cy + r * Math.sin(phi) * Math.sin(theta);
    const depth = (Math.cos(phi) + 1) * 0.5;
    const isPrimary = i % 11 === 0;
    const isGold = i % 15 === 0;
    return {
      id: i,
      x,
      y,
      r: isPrimary ? 3.8 : 1.4 + depth * 1.8,
      opacity: 0.25 + depth * 0.65,
      color: isGold ? "#D4AF37" : isPrimary ? "#E0F2FE" : "#38BDF8",
      delay: (seeded(i + 42) * 4.6).toFixed(2),
      tier: i >= 44 ? "desktop" : i >= 28 ? "tablet" : "all",
    };
  });

  // Connect each node to its 2 nearest neighbors with gentle curved Bezier pathways.
  const edges = [];
  for (let i = 0; i < count; i += 1) {
    const a = nodes[i];
    const dists = [];
    for (let j = i + 1; j < count; j += 1) {
      const b = nodes[j];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d < 105) dists.push({ j, d });
    }
    dists.sort((p, q) => p.d - q.d);
    for (const item of dists.slice(0, 2)) {
      const b = nodes[item.j];
      const mx = (a.x + b.x) * 0.5 + (cx - (a.x + b.x) * 0.5) * 0.16;
      const my = (a.y + b.y) * 0.5 + (cy - (a.y + b.y) * 0.5) * 0.16;
      edges.push({
        id: `${i}-${item.j}`,
        d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
        opacity: (0.14 + (1 - item.d / 110) * 0.28).toFixed(2),
        stroke: i % 9 === 0 ? "#A5F3FC" : "#38BDF8",
        tier: item.j >= 44 ? "desktop" : item.j >= 28 ? "tablet" : "all",
      });
    }
  }

  return { nodes, edges };
}

export default function ProfessorXEffects() {
  const [cerebroOpen, setCerebroOpen] = useState(false);
  const triggerRef = useRef(null);
  const { nodes, edges } = useMemo(() => buildCollectiveNetwork(), []);

  const handleCloseCerebro = () => {
    setCerebroOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  return (
    <>
      {/* Monumental spherical Collective Consciousness behind Professor Xavier */}
      <div aria-hidden="true" data-depth="4" className={styles.wrapper}>
        <div className={styles.groundShadow} />

        <div className={styles.sphereLayer}>
          <svg viewBox="0 0 560 560" fill="none" className={styles.sphereSvg}>
            <defs>
              <radialGradient id="px-core-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#A5F3FC" stopOpacity="0.46" />
                <stop offset="30%" stopColor="#38BDF8" stopOpacity="0.22" />
                <stop offset="68%" stopColor="#183B56" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#050A12" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="280" cy="280" r="248" fill="url(#px-core-glow)" />
            <circle cx="280" cy="280" r="196" stroke="#38BDF8" strokeWidth="0.7" opacity="0.2" />
            <circle cx="280" cy="280" r="142" stroke="#A5F3FC" strokeWidth="0.6" strokeDasharray="3 9" opacity="0.22" />

            <g className={styles.sphereRotate}>
              {edges.map((e) => (
                <path
                  key={e.id}
                  d={e.d}
                  stroke={e.stroke}
                  strokeWidth="0.85"
                  opacity={e.opacity}
                  className={
                    e.tier === "desktop"
                      ? styles.nodeDesktopOnly
                      : e.tier === "tablet"
                        ? styles.nodeTabletOnly
                        : undefined
                  }
                />
              ))}

              {nodes.map((n) => (
                <circle
                  key={n.id}
                  cx={n.x.toFixed(1)}
                  cy={n.y.toFixed(1)}
                  r={n.r}
                  fill={n.color}
                  opacity={n.opacity}
                  style={{ animationDelay: `${n.delay}s` }}
                  className={`${styles.neuralNode} ${
                    n.tier === "desktop"
                      ? styles.nodeDesktopOnly
                      : n.tier === "tablet"
                        ? styles.nodeTabletOnly
                        : undefined
                  }`}
                />
              ))}
            </g>
          </svg>
        </div>
      </div>

      {/* Subtle psychic resonance waves radiating softly from Xavier's raised temple */}
      <div aria-hidden="true" className={styles.waveOverlay}>
        <div className={styles.templeOrigin}>
          <span className={styles.waveRing} />
          <span className={`${styles.waveRing} ${styles.waveRingDelay}`} />
        </div>
      </div>

      {/* Single discreet Phase 2 entry control */}
      <div className={styles.cerebroTriggerWrap}>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setCerebroOpen(true)}
          className={styles.cerebroBtn}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
          </svg>
          Enter Cerebro
        </button>
        <span className={styles.cerebroSub}>Every mind has a signature.</span>
      </div>

      {cerebroOpen && <ProfessorXCerebroOverlay onClose={handleCloseCerebro} />}
    </>
  );
}
