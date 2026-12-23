"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./InvisibleWomanForceFieldEffects.module.css";

const MAX_RIPPLES = 6;

export default function InvisibleWomanForceFieldEffects({
  invisibleActive,
  onToggleInvisibility,
}) {
  const wrapperRef = useRef(null);
  const shieldRef = useRef(null);
  const flareRef = useRef(null);
  const rippleRefs = useRef([]);
  const statusRef = useRef(null);
  const pctRef = useRef(null);
  const nextRippleRef = useRef(0);
  const invisTweenRef = useRef(null);
  const flareTweenRef = useRef(null);
  const progressObjRef = useRef({ value: 0 });
  const mountedRef = useRef(true);

  const cursorRef = useRef({
    tx: 50,
    ty: 38,
    cx: 50,
    cy: 38,
    top: 0,
    cop: 0,
    inside: false,
  });

  // Trigger a refractive ripple originating at exact normalized shield coordinates (0..1).
  const spawnRipple = useCallback((normX, normY, strength = 1) => {
    const shield = shieldRef.current;
    if (!shield) return;

    const isMobile =
      typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;
    const poolSize = isMobile ? 3 : MAX_RIPPLES;
    const idx = nextRippleRef.current % poolSize;
    nextRippleRef.current = idx + 1;

    const rippleEl = rippleRefs.current[idx];
    const flareEl = flareRef.current;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rippleEl) {
      rippleEl.style.left = `${(normX * 100).toFixed(1)}%`;
      rippleEl.style.top = `${(normY * 100).toFixed(1)}%`;
      gsap.killTweensOf(rippleEl);

      if (reduced) {
        gsap.fromTo(
          rippleEl,
          { opacity: 0.55, scale: 1.2 },
          { opacity: 0, duration: 0.5, ease: "power2.out" }
        );
      } else {
        gsap.fromTo(
          rippleEl,
          { opacity: 0.92 * strength, scale: 0.14 },
          {
            opacity: 0,
            scale: 2.85 * strength,
            duration: 0.92,
            ease: "power2.out",
          }
        );
      }
    }

    if (flareEl) {
      if (flareTweenRef.current) flareTweenRef.current.kill();
      flareTweenRef.current = gsap.fromTo(
        flareEl,
        { opacity: 0.65 * strength },
        { opacity: 0, duration: reduced ? 0.35 : 0.72, ease: "power2.out" }
      );
    }
  }, []);

  // Cursor proximity reveal + click/tap impact ripples bound to parent section.
  useEffect(() => {
    mountedRef.current = true;
    const wrapper = wrapperRef.current;
    const shield = shieldRef.current;
    if (!wrapper || !shield) return;

    const section = wrapper.closest("section");
    if (!section) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = cursorRef.current;
    const ripples = rippleRefs.current;

    const onPointerMove = (event) => {
      if (event.pointerType === "touch" || reduced) return;
      const rect = shield.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      // Compute normalized elliptical distance from dome center (0.5, 0.5).
      const ex = (nx - 0.5) / 0.54;
      const ey = (ny - 0.5) / 0.54;
      const dist = Math.hypot(ex, ey);

      if (dist <= 1.25) {
        state.tx = Math.max(0, Math.min(100, nx * 100));
        state.ty = Math.max(0, Math.min(100, ny * 100));
        state.top = Math.max(0, Math.min(1, 1 - Math.max(0, dist - 0.55) / 0.7));
        state.inside = true;
      } else {
        state.top = 0;
        state.inside = false;
      }
    };

    const onPointerLeave = () => {
      state.top = 0;
      state.inside = false;
    };

    const onPointerDown = (event) => {
      if (event.target.closest("button, a, [role='dialog']")) return;
      const rect = shield.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      const ex = (nx - 0.5) / 0.52;
      const ey = (ny - 0.5) / 0.52;
      if (Math.hypot(ex, ey) <= 1.12) {
        spawnRipple(
          Math.max(0.06, Math.min(0.94, nx)),
          Math.max(0.06, Math.min(0.94, ny)),
          1
        );
      }
    };

    const tick = () => {
      const ease = state.inside ? 0.16 : 0.08;
      state.cx += (state.tx - state.cx) * ease;
      state.cy += (state.ty - state.cy) * ease;
      state.cop += (state.top - state.cop) * ease;
      if (state.cop < 0.005) state.cop = 0;
      shield.style.setProperty("--fx-x", `${state.cx.toFixed(1)}%`);
      shield.style.setProperty("--fx-y", `${state.cy.toFixed(1)}%`);
      shield.style.setProperty("--fx-op", state.cop.toFixed(3));
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("pointerdown", onPointerDown);
    if (!reduced) gsap.ticker.add(tick);

    return () => {
      mountedRef.current = false;
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      section.removeEventListener("pointerdown", onPointerDown);
      gsap.ticker.remove(tick);
      if (flareTweenRef.current) {
        flareTweenRef.current.kill();
        flareTweenRef.current = null;
      }
      ripples.forEach((el) => {
        if (el) gsap.killTweensOf(el);
      });
    };
  }, [spawnRipple]);

  // Optical camouflage animation driving Sue Storm's render + faint ghost silhouette imperatively.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const section = wrapper?.closest("section");
    if (!section) return;

    const renderPrimary = section.querySelector("[data-sue-render]");
    const renderGhost = section.querySelector("[data-sue-ghost]");
    if (!renderPrimary) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetValue = invisibleActive ? 1 : 0;

    if (invisTweenRef.current) {
      invisTweenRef.current.kill();
      invisTweenRef.current = null;
    }

    const applyVisuals = (p) => {
      const pct = Math.round(p * 100);
      if (pctRef.current) pctRef.current.textContent = `${pct}%`;

      if (statusRef.current) {
        if (p <= 0.01) statusRef.current.textContent = "INACTIVE";
        else if (p >= 0.99) statusRef.current.textContent = "ACTIVE";
        else statusRef.current.textContent = invisibleActive ? "ACTIVATING" : "RESTORING";
      }

      // Sweep optical mask smoothly from top-center downward so Sue visibly phases out.
      const primaryOpacity = Math.max(0, 1 - p * 1.15);
      renderPrimary.style.opacity = primaryOpacity.toFixed(3);
      if (p > 0.02 && p < 0.98) {
        const stop = (100 - p * 112).toFixed(1);
        const mask = `linear-gradient(180deg, transparent ${Math.max(0, stop - 16)}%, black ${stop}%)`;
        renderPrimary.style.maskImage = mask;
        renderPrimary.style.webkitMaskImage = mask;
      } else {
        renderPrimary.style.maskImage = "none";
        renderPrimary.style.webkitMaskImage = "none";
      }

      // Faint alpha-derived refractive outline remains subtly readable even at 100%.
      if (renderGhost) {
        const ghostOpacity = p * 0.16;
        renderGhost.style.opacity = ghostOpacity.toFixed(3);
      }
    };

    if (reduced) {
      progressObjRef.current.value = targetValue;
      applyVisuals(targetValue);
      return;
    }

    invisTweenRef.current = gsap.to(progressObjRef.current, {
      value: targetValue,
      duration: 0.95,
      ease: "power2.inOut",
      onUpdate: () => applyVisuals(progressObjRef.current.value),
      onComplete: () => {
        applyVisuals(targetValue);
        invisTweenRef.current = null;
      },
    });

    if (invisibleActive) {
      spawnRipple(0.5, 0.36, 0.95);
    }

    return () => {
      if (invisTweenRef.current) {
        invisTweenRef.current.kill();
        invisTweenRef.current = null;
      }
    };
  }, [invisibleActive, spawnRipple]);

  const handleTestField = () => {
    spawnRipple(0.5, 0.42, 1.08);
    window.setTimeout(() => {
      if (mountedRef.current) spawnRipple(0.36, 0.3, 0.8);
    }, 140);
    window.setTimeout(() => {
      if (mountedRef.current) spawnRipple(0.64, 0.56, 0.78);
    }, 260);
  };

  return (
    <>
      <div
        ref={wrapperRef}
        aria-hidden="true"
        data-depth="4"
        className={styles.wrapper}
      >
        {/* Subtle translucent Fantastic Four '4' emblem anchored behind Sue */}
        <div className={styles.backEmblemLayer}>
          <svg
            viewBox="0 0 560 560"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={styles.backEmblemSvg}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="iw-emblem-stroke" x1="120" y1="80" x2="440" y2="480" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.45" />
                <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#164E63" stopOpacity="0.24" />
              </linearGradient>
            </defs>
            <circle cx="280" cy="280" r="228" stroke="url(#iw-emblem-stroke)" strokeWidth="1.2" strokeDasharray="8 10" opacity="0.52" />
            <circle cx="280" cy="280" r="196" stroke="#BAE6FD" strokeWidth="1" opacity="0.24" />
            <circle cx="280" cy="280" r="158" fill="#0B253A" fillOpacity="0.22" stroke="url(#iw-emblem-stroke)" strokeWidth="9" />
            <path
              d="M312 174 L340 174 L340 296 L366 296 L366 324 L340 324 L340 384 L306 384 L306 324 L204 324 L204 296 L290 174 Z M304 214 L242 296 L304 296 Z"
              fill="#BAE6FD"
              fillOpacity="0.08"
              stroke="#E0F2FE"
              strokeWidth="1.6"
              strokeOpacity="0.4"
            />
          </svg>
        </div>

        {/* Protective refractive force-field dome */}
        <div ref={shieldRef} className={styles.shieldHost}>
          <div className={styles.shieldRim} />
          <div className={styles.cursorGlow} />

          {/* Glass-like curved specular edge highlights */}
          <svg
            viewBox="0 0 400 560"
            fill="none"
            preserveAspectRatio="none"
            className={styles.specularSvg}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="iw-spec-a" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.72" />
                <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="iw-spec-b" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
                <stop offset="50%" stopColor="#7DD3FC" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#F0F9FF" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path
              d="M92 78 C46 138, 28 214, 34 292"
              stroke="url(#iw-spec-a)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M124 44 C156 26, 210 18, 258 28"
              stroke="#F0F9FF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.46"
            />
            <path
              d="M362 292 C364 366, 344 434, 304 484"
              stroke="url(#iw-spec-b)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>

          {/* Bounded reusable impact ripple pool clipped to shield dome */}
          <div className={styles.rippleLayer}>
            {Array.from({ length: MAX_RIPPLES }).map((_, i) => (
              <span
                key={i}
                ref={(el) => {
                  rippleRefs.current[i] = el;
                }}
                className={styles.ripple}
              />
            ))}
          </div>

          <div ref={flareRef} className={styles.impactFlare} />
        </div>
      </div>

      {/* Accessible interactive controls outside aria-hidden */}
      <div className={styles.controls}>
        <div className={styles.readout} aria-live="polite">
          <span>
            Optical Camouflage:{" "}
            <span ref={statusRef} className={styles.statusText}>
              INACTIVE
            </span>
          </span>
          <span className={styles.percentWrap}>
            Invisibility: <span ref={pctRef}>0%</span>
          </span>
        </div>
        <div className={styles.buttonRow}>
          <button
            type="button"
            onClick={onToggleInvisibility}
            aria-pressed={invisibleActive}
            className={`${styles.controlBtn} ${invisibleActive ? styles.controlBtnActive : ""}`}
          >
            {invisibleActive ? "Deactivate Invisibility" : "Activate Invisibility"}
          </button>
          <button
            type="button"
            onClick={handleTestField}
            className={styles.controlBtn}
          >
            Test Force Field
          </button>
        </div>
      </div>
    </>
  );
}
