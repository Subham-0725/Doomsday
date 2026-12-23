"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./MisterFantasticElasticEffects.module.css";

const CX = 480;
const CY = 330;

// Analytical cubic Bezier point evaluation so orbital nodes stay locked to deformed paths.
function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

function buildEllipseOrbitPath(rx, ry, rotDeg, dx, dy, weight) {
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const rotate = (lx, ly) => ({
    x: CX + lx * cos - ly * sin,
    y: CY + lx * sin + ly * cos,
  });

  // Stretch only the outer lobe control points toward the pointer vector (dx, dy)
  const sx = dx * weight;
  const sy = dy * weight;
  const k = 0.5523;

  const p0 = rotate(-rx + sx * 0.35, sy * 0.35);
  const p1 = rotate(-rx + sx * 0.35, -ry * k + sy * 0.45);
  const p2 = rotate(-rx * k + sx * 0.65, -ry + sy * 0.85);
  const p3 = rotate(sx * 0.8, -ry + sy);

  const p4 = rotate(rx * k + sx * 0.95, -ry + sy * 0.85);
  const p5 = rotate(rx + sx, -ry * k + sy * 0.45);
  const p6 = rotate(rx + sx, sy * 0.35);

  const p7 = rotate(rx + sx, ry * k + sy * 0.45);
  const p8 = rotate(rx * k + sx * 0.65, ry + sy * 0.85);
  const p9 = rotate(sx * 0.35, ry + sy);

  const p10 = rotate(-rx * k + sx * 0.25, ry + sy * 0.65);
  const p11 = rotate(-rx + sx * 0.35, ry * k + sy * 0.35);

  const d = [
    `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`,
    `C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    `C ${p4.x.toFixed(1)} ${p4.y.toFixed(1)}, ${p5.x.toFixed(1)} ${p5.y.toFixed(1)}, ${p6.x.toFixed(1)} ${p6.y.toFixed(1)}`,
    `C ${p7.x.toFixed(1)} ${p7.y.toFixed(1)}, ${p8.x.toFixed(1)} ${p8.y.toFixed(1)}, ${p9.x.toFixed(1)} ${p9.y.toFixed(1)}`,
    `C ${p10.x.toFixed(1)} ${p10.y.toFixed(1)}, ${p11.x.toFixed(1)} ${p11.y.toFixed(1)}, ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Z`,
  ].join(" ");

  return {
    d,
    segments: [
      [p0, p1, p2, p3],
      [p3, p4, p5, p6],
      [p6, p7, p8, p9],
      [p9, p10, p11, p0],
    ],
  };
}

function pointOnOrbit(segments, u) {
  const norm = ((u % 1) + 1) % 1;
  const scaled = norm * 4;
  const segIndex = Math.min(3, Math.floor(scaled));
  const localT = scaled - segIndex;
  const [a, b, c, d] = segments[segIndex];
  return cubicPoint(a, b, c, d, localT);
}

export default function MisterFantasticElasticEffects() {
  const wrapperRef = useRef(null);
  const orbitARef = useRef(null);
  const orbitBRef = useRef(null);
  const orbitCRef = useRef(null);
  const nodeARef = useRef(null);
  const nodeBRef = useRef(null);
  const nodeCRef = useRef(null);
  const readoutPctRef = useRef(null);
  const readoutStatusRef = useRef(null);
  const demoTweenRef = useRef(null);

  // Mutable animation state stored in refs — zero React re-renders per pointer event.
  const animRef = useRef({
    targetX: 0,
    targetY: 0,
    curX: 0,
    curY: 0,
    phase: 0,
    lastPct: -1,
    active: false,
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const applyGeometry = (dx, dy, phase) => {
      const orbA = buildEllipseOrbitPath(292, 112, -4, dx, dy, 1);
      const orbB = buildEllipseOrbitPath(264, 118, -32, dx, dy, 0.78);
      const orbC = buildEllipseOrbitPath(264, 118, 28, dx, dy, 0.62);

      orbitARef.current?.setAttribute("d", orbA.d);
      orbitBRef.current?.setAttribute("d", orbB.d);
      orbitCRef.current?.setAttribute("d", orbC.d);

      const ptA = pointOnOrbit(orbA.segments, phase * 0.055);
      const ptB = pointOnOrbit(orbB.segments, phase * 0.042 + 0.34);
      const ptC = pointOnOrbit(orbC.segments, -phase * 0.048 + 0.68);

      nodeARef.current?.setAttribute("cx", ptA.x.toFixed(1));
      nodeARef.current?.setAttribute("cy", ptA.y.toFixed(1));
      nodeBRef.current?.setAttribute("cx", ptB.x.toFixed(1));
      nodeBRef.current?.setAttribute("cy", ptB.y.toFixed(1));
      nodeCRef.current?.setAttribute("cx", ptC.x.toFixed(1));
      nodeCRef.current?.setAttribute("cy", ptC.y.toFixed(1));

      const pct = Math.min(100, Math.round(Math.hypot(dx, dy) / 58 * 100));
      if (pct !== animRef.current.lastPct) {
        animRef.current.lastPct = pct;
        if (readoutPctRef.current) readoutPctRef.current.textContent = `${pct}%`;
        if (readoutStatusRef.current) {
          readoutStatusRef.current.textContent = pct >= 8 ? "ADAPTING" : "STABLE";
        }
      }
    };

    // Draw clean neutral static geometry immediately.
    applyGeometry(0, 0, 0);
    if (reducedMotion) return;

    const section = wrapper.closest("section") || wrapper;
    const state = animRef.current;

    const onPointerMove = (event) => {
      if (event.pointerType === "touch") return;
      const rect = section.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      state.targetX = nx * 56;
      state.targetY = ny * 38;
      state.active = true;
    };

    const onPointerLeave = () => {
      state.targetX = 0;
      state.targetY = 0;
      state.active = false;
    };

    const tick = (_, deltaMs) => {
      const dt = Math.min(deltaMs, 48) / 1000;
      state.phase += dt;
      const ease = state.active ? 0.14 : 0.085;
      state.curX += (state.targetX - state.curX) * ease;
      state.curY += (state.targetY - state.curY) * ease;
      if (Math.abs(state.curX) < 0.05) state.curX = 0;
      if (Math.abs(state.curY) < 0.05) state.curY = 0;
      applyGeometry(state.curX, state.curY, state.phase);
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    gsap.ticker.add(tick);

    return () => {
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      gsap.ticker.remove(tick);
      if (demoTweenRef.current) {
        demoTweenRef.current.kill();
        demoTweenRef.current = null;
      }
    };
  }, []);

  const handleElasticDemo = () => {
    const state = animRef.current;
    if (demoTweenRef.current) demoTweenRef.current.kill();
    const proxy = { x: state.curX, y: state.curY };
    state.active = true;
    demoTweenRef.current = gsap.timeline({
      onUpdate: () => {
        state.targetX = proxy.x;
        state.targetY = proxy.y;
      },
      onComplete: () => {
        state.active = false;
        state.targetX = 0;
        state.targetY = 0;
      },
    })
      .to(proxy, { x: 48, y: -22, duration: 0.45, ease: "power2.out" })
      .to(proxy, { x: -42, y: 20, duration: 0.65, ease: "power2.inOut" })
      .to(proxy, { x: 0, y: 0, duration: 0.85, ease: "elastic.out(1, 0.55)" });
  };

  return (
    <div
      ref={wrapperRef}
      aria-hidden="false"
      data-ink
      data-depth="4"
      className={styles.wrapper}
    >
      {/* Retro-futuristic cosmic navy & scientific blue atmospheric wash */}
      <div className={styles.atmosphere} aria-hidden="true" />

      <svg
        viewBox="0 0 960 660"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <filter id="mf-soft-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="mf-emblem-ring" x1="320" y1="160" x2="640" y2="490" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8F1FA" stopOpacity="0.9" />
            <stop offset="48%" stopColor="#5295F5" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#123D73" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Subtle retro-futuristic blueprint construction crosshairs */}
        <g stroke="#7DD3FC" strokeWidth="0.7" opacity="0.22">
          <line x1="480" y1="48" x2="480" y2="612" strokeDasharray="5 7" />
          <line x1="120" y1="330" x2="840" y2="330" strokeDasharray="5 7" />
          <circle cx="480" cy="330" r="248" strokeDasharray="3 11" />
        </g>

        {/* Monumental Fantastic Four Emblem (remains stable & recognizable) */}
        <g opacity="0.86">
          <circle cx="480" cy="330" r="148" fill="#0B203B" fillOpacity="0.62" stroke="url(#mf-emblem-ring)" strokeWidth="10" />
          <circle cx="480" cy="330" r="130" stroke="#7DD3FC" strokeWidth="1" opacity="0.45" />
          {/* Geometric Fantastic Four '4' */}
          <path
            d="M506 232 L532 232 L532 346 L556 346 L556 372 L532 372 L532 426 L500 426 L500 372 L408 372 L408 346 L486 232 Z M499 268 L442 346 L499 346 Z"
            fill="#E8F1FA"
            fillOpacity="0.22"
            stroke="#E8F1FA"
            strokeWidth="2"
          />
        </g>

        {/* Interactive Elastic Orbital Paths (real-time cubic Bezier deformation) */}
        <g filter="url(#mf-soft-glow)">
          <path
            ref={orbitARef}
            stroke="#7DD3FC"
            strokeWidth="2"
            strokeOpacity="0.86"
            fill="none"
          />
          <path
            ref={orbitBRef}
            stroke="#5295F5"
            strokeWidth="1.6"
            strokeOpacity="0.72"
            fill="none"
          />
          <path
            ref={orbitCRef}
            stroke="#E8F1FA"
            strokeWidth="1.3"
            strokeOpacity="0.58"
            fill="none"
          />
        </g>

        {/* Orbital Nodes locked analytically to their deformed Bezier curves */}
        <g filter="url(#mf-soft-glow)">
          <circle ref={nodeARef} r="5.5" fill="#E8F1FA" stroke="#2563EB" strokeWidth="2" />
          <circle ref={nodeBRef} r="4.5" fill="#7DD3FC" />
          <circle ref={nodeCRef} r="4" fill="#C6AC7C" />
        </g>
      </svg>

      {/* Compact scientific readout + accessible elastic demo trigger */}
      <div className={styles.telemetry}>
        <div className={styles.readout} aria-hidden="true">
          <span className={styles.readoutLabel}>Elastic deformation</span>
          <span ref={readoutPctRef} className={styles.readoutValue}>0%</span>
          <span ref={readoutStatusRef} className={styles.readoutStatus}>STABLE</span>
        </div>
        <button
          type="button"
          onClick={handleElasticDemo}
          className={styles.demoButton}
          aria-label="Run elastic geometry demonstration"
        >
          Explore elasticity
        </button>
      </div>
    </div>
  );
}
