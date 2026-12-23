"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./HumanTorchEffects.module.css";

// Normalized hand positions measured directly from public/images/characters/human-torch/render.webp (828 x 1229)
const HAND_ORIGINS = [
  { x: 0.08, y: 0.44 }, // viewer-left hand
  { x: 0.91, y: 0.34 }, // viewer-right hand
];

const MAX_PROJECTILES = 5;
const MAX_EMBERS = 16;

export default function HumanTorchEffects() {
  // Single source of truth for state machine: idle | igniting | flame-on | extinguishing
  const [phase, setPhase] = useState("idle");
  const [isTouch, setIsTouch] = useState(false);

  const wrapperRef = useRef(null);
  const fxStageRef = useRef(null);
  const flashRef = useRef(null);
  const trailRef = useRef(null);
  const thermalFillRef = useRef(null);
  const thermalPctRef = useRef(null);
  const handLeftRef = useRef(null);
  const handRightRef = useRef(null);
  const projRefs = useRef([]);
  const impactRefs = useRef([]);
  const emberRefs = useRef([]);

  const heatProxyRef = useRef({ value: 0 });
  const flameTweenRef = useRef(null);
  const emberTweensRef = useRef([]);
  const nextPoolIdxRef = useRef(0);
  const handToggleRef = useRef(0);
  const lastShotRef = useRef(0);
  const phaseRef = useRef("idle");
  const mountedRef = useRef(true);
  const pointerDownPosRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setIsTouch(window.matchMedia("(hover: none), (pointer: coarse)").matches);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Single driver updating wrapper CSS var, reactive typography var, and thermal bar.
  const applyHeatVisuals = useCallback((v) => {
    const clamped = Math.max(0, Math.min(1, v));
    const wrapper = wrapperRef.current;
    const section = wrapper?.closest("section");

    if (wrapper) wrapper.style.setProperty("--heat", clamped.toFixed(3));
    if (section) section.style.setProperty("--flame-heat", clamped.toFixed(3));
    if (thermalFillRef.current) {
      thermalFillRef.current.style.transform = `scaleX(${clamped.toFixed(3)})`;
    }
    if (thermalPctRef.current) {
      thermalPctRef.current.textContent = `${Math.round(clamped * 100)}%`;
    }
  }, []);

  const flashHandAt = useCallback((handIndex, stageRect, figRect) => {
    const handEl = handIndex === 0 ? handLeftRef.current : handRightRef.current;
    if (!handEl) return;
    const h = HAND_ORIGINS[handIndex];
    const x = figRect.left + figRect.width * h.x - stageRect.left;
    const y = figRect.top + figRect.height * h.y - stageRect.top;
    gsap.killTweensOf(handEl);
    gsap.fromTo(
      handEl,
      { x, y, scale: 0.45, opacity: 0.95 },
      { scale: 1.55, opacity: 0, duration: 0.34, ease: "power2.out" }
    );
  }, []);

  // Launch a pooled directional fireball from Johnny's alternating actual hand toward (clientX, clientY).
  const launchFireball = useCallback(
    (clientX, clientY) => {
      const now = performance.now();
      if (now - lastShotRef.current < 160) return;
      lastShotRef.current = now;

      const fxStage = fxStageRef.current;
      const section = wrapperRef.current?.closest("section");
      if (!fxStage || !section) return;

      const stageRect = fxStage.getBoundingClientRect();
      const figureEl = section.querySelector("[data-figure]");
      const figRect = figureEl?.getBoundingClientRect() || stageRect;

      const handIndex = handToggleRef.current % HAND_ORIGINS.length;
      handToggleRef.current += 1;
      const hand = HAND_ORIGINS[handIndex];

      const startX = figRect.left + figRect.width * hand.x - stageRect.left;
      const startY = figRect.top + figRect.height * hand.y - stageRect.top;
      const endX = Math.max(28, Math.min(stageRect.width - 28, clientX - stageRect.left));
      const endY = Math.max(28, Math.min(stageRect.height - 28, clientY - stageRect.top));

      const dx = endX - startX;
      const dy = endY - startY;
      const dist = Math.hypot(dx, dy);
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const duration = Math.max(0.24, Math.min(0.62, dist / 1400));

      flashHandAt(handIndex, stageRect, figRect);

      const isMobile = window.matchMedia("(max-width: 639px)").matches;
      const poolSize = isMobile ? 3 : MAX_PROJECTILES;
      const idx = nextPoolIdxRef.current % poolSize;
      nextPoolIdxRef.current = idx + 1;

      const projEl = projRefs.current[idx];
      const impactEl = impactRefs.current[idx];
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        if (impactEl) {
          gsap.killTweensOf(impactEl);
          gsap.fromTo(
            impactEl,
            { x: endX, y: endY, scale: 0.6, opacity: 0.78 },
            { scale: 1.05, opacity: 0, duration: 0.48, ease: "power2.out" }
          );
        }
        return;
      }

      if (projEl) {
        gsap.killTweensOf(projEl);
        gsap.fromTo(
          projEl,
          { x: startX, y: startY, rotation: angleDeg, scale: 0.65, opacity: 1 },
          {
            x: endX,
            y: endY,
            rotation: angleDeg,
            scale: 1.12,
            opacity: 1,
            duration,
            ease: "power2.out",
            onComplete: () => {
              if (!mountedRef.current) return;
              gsap.set(projEl, { opacity: 0 });
              if (impactEl) {
                gsap.killTweensOf(impactEl);
                gsap.fromTo(
                  impactEl,
                  { x: endX, y: endY, scale: 0.16, opacity: 1 },
                  { scale: 1.32, opacity: 0, duration: 0.68, ease: "power2.out" }
                );
              }
            },
          }
        );
      }
    },
    [flashHandAt]
  );

  // Ambient rising ember pool (parent opacity is strictly 0 at FLAME OFF).
  useEffect(() => {
    mountedRef.current = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const embers = emberRefs.current;
    const section = wrapperRef.current?.closest("section");

    applyHeatVisuals(0);

    if (!reduced) {
      const created = embers.map((el, i) => {
        if (!el) return null;
        const leftPct = 10 + ((i * 5.7) % 80);
        const driftX = (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 10);
        const riseY = -(210 + (i % 5) * 72);
        el.style.left = `${leftPct.toFixed(1)}%`;

        return gsap.fromTo(
          el,
          { y: 0, x: 0, opacity: 0, scale: 0.65 },
          {
            y: riseY,
            x: driftX,
            opacity: i % 3 === 0 ? 0.92 : 0.68,
            scale: 1.15,
            duration: 2.2 + (i % 4) * 0.55,
            delay: (i * 0.2) % 2,
            repeat: -1,
            ease: "sine.out",
          }
        );
      });
      emberTweensRef.current = created.filter(Boolean);
    }

    const projs = projRefs.current;
    const impacts = impactRefs.current;
    const flashEl = flashRef.current;
    const handL = handLeftRef.current;
    const handR = handRightRef.current;

    return () => {
      mountedRef.current = false;
      if (flameTweenRef.current) {
        flameTweenRef.current.kill();
        flameTweenRef.current = null;
      }
      emberTweensRef.current.forEach((t) => t.kill());
      emberTweensRef.current = [];
      projs.forEach((el) => el && gsap.killTweensOf(el));
      impacts.forEach((el) => el && gsap.killTweensOf(el));
      if (flashEl) gsap.killTweensOf(flashEl);
      if (handL) gsap.killTweensOf(handL);
      if (handR) gsap.killTweensOf(handR);
      if (section) section.style.removeProperty("--flame-heat");
    };
  }, [applyHeatVisuals]);

  // Pointer fireball launching + cursor ember glow only during flame-on.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const section = wrapper?.closest("section");
    const trail = trailRef.current;
    if (!section) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const trailX = trail ? gsap.quickTo(trail, "x", { duration: 0.12, ease: "power2.out" }) : null;
    const trailY = trail ? gsap.quickTo(trail, "y", { duration: 0.12, ease: "power2.out" }) : null;

    const onPointerMove = (e) => {
      if (e.pointerType === "touch" || reduced || !trail || phaseRef.current !== "flame-on") {
        if (trail) gsap.set(trail, { opacity: 0 });
        return;
      }
      const rect = fxStageRef.current?.getBoundingClientRect();
      if (!rect) return;
      trailX(e.clientX - rect.left);
      trailY(e.clientY - rect.top);
      gsap.set(trail, { opacity: 0.72 });
    };

    const onPointerLeave = () => {
      if (trail) gsap.to(trail, { opacity: 0, duration: 0.2, overwrite: true });
    };

    const onPointerDown = (e) => {
      if (e.target.closest("button, a, [role='dialog']")) return;
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      if (phaseRef.current !== "flame-on") return;
      if (e.target.closest("button, a, [role='dialog']")) return;
      const start = pointerDownPosRef.current;
      pointerDownPosRef.current = null;
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 14) return;
      launchFireball(e.clientX, e.clientY);
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("pointerdown", onPointerDown, { passive: true });
    section.addEventListener("pointerup", onPointerUp, { passive: true });

    return () => {
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      section.removeEventListener("pointerdown", onPointerDown);
      section.removeEventListener("pointerup", onPointerUp);
    };
  }, [launchFireball]);

  // Coordinated multi-stage FLAME ON / FLAME OFF timeline driven by a single source of truth.
  const toggleFlame = useCallback(() => {
    const targetIsOn = phaseRef.current === "idle" || phaseRef.current === "extinguishing";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fxStage = fxStageRef.current;
    const section = wrapperRef.current?.closest("section");

    if (flameTweenRef.current) {
      flameTweenRef.current.kill();
      flameTweenRef.current = null;
    }

    setPhase(targetIsOn ? "igniting" : "extinguishing");

    if (targetIsOn && !reduced && fxStage && section) {
      const stageRect = fxStage.getBoundingClientRect();
      const figRect = section.querySelector("[data-figure]")?.getBoundingClientRect() || stageRect;
      // Stage 1: ignite both hands first!
      flashHandAt(0, stageRect, figRect);
      flashHandAt(1, stageRect, figRect);

      if (flashRef.current) {
        gsap.fromTo(
          flashRef.current,
          { opacity: 0, scale: 0.68 },
          {
            opacity: 0.78,
            scale: 1.15,
            duration: 0.48,
            delay: 0.25,
            ease: "power2.out",
            yoyo: true,
            repeat: 1,
          }
        );
      }
    } else if (!targetIsOn) {
      // Safely fade any active trail immediately on FLAME OFF.
      if (trailRef.current) gsap.to(trailRef.current, { opacity: 0, duration: 0.2 });
    }

    flameTweenRef.current = gsap.to(heatProxyRef.current, {
      value: targetIsOn ? 1 : 0,
      duration: reduced ? 0.35 : targetIsOn ? 1.65 : 1.15,
      ease: targetIsOn ? "power2.inOut" : "power2.out",
      onUpdate: () => applyHeatVisuals(heatProxyRef.current.value),
      onComplete: () => {
        if (!mountedRef.current) return;
        applyHeatVisuals(targetIsOn ? 1 : 0);
        setPhase(targetIsOn ? "flame-on" : "idle");
        flameTweenRef.current = null;
      },
    });
  }, [applyHeatVisuals, flashHandAt]);

  const isIgnited = phase === "flame-on";
  const isActive = phase === "igniting" || phase === "flame-on";

  return (
    <>
      <div
        ref={wrapperRef}
        aria-hidden="true"
        data-depth="4"
        className={styles.wrapper}
      >
        <div className={styles.firelight} />

        {/* Forged-in-fire Fantastic Four '4' emblem with scoped SVG turbulence fire */}
        <div className={styles.emblemLayer}>
          <svg
            viewBox="0 0 560 560"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={styles.emblemSvg}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ht-emblem-hot" x1="200" y1="80" x2="360" y2="470" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF9ED" />
                <stop offset="22%" stopColor="#FDE047" />
                <stop offset="56%" stopColor="#F97316" />
                <stop offset="86%" stopColor="#991B1B" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </linearGradient>
              <radialGradient id="ht-emblem-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.48" />
                <stop offset="48%" stopColor="#EA580C" stopOpacity="0.3" />
                <stop offset="78%" stopColor="#7F1D1D" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#140807" stopOpacity="0" />
              </radialGradient>
              {/* Scoped displacement filter ONLY on this small emblem layer for organic fire */}
              <filter id="ht-fire-edge" x="-22%" y="-22%" width="144%" height="144%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.024 0.052"
                  numOctaves="3"
                  seed="7"
                  result="noise"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="18"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>

            {/* Dark metallic inactive Fantastic Four foundation */}
            <circle cx="280" cy="280" r="168" fill="#140807" fillOpacity="0.5" stroke="#3D1C16" strokeWidth="9" />
            <circle cx="280" cy="280" r="154" stroke="#7F1D1D" strokeWidth="1" opacity="0.45" />
            <path
              d="M312 174 L340 174 L340 296 L366 296 L366 324 L340 324 L340 384 L306 384 L306 324 L204 324 L204 296 L290 174 Z M304 214 L242 296 L304 296 Z"
              fill="#1E0D0A"
              fillOpacity="0.7"
              stroke="#C6AC7C"
              strokeWidth="1.4"
              strokeOpacity="0.4"
            />

            {/* Physically burning emblem layer driven strictly by --heat */}
            <g className={styles.emblemFlameGroup}>
              <circle cx="280" cy="280" r="236" fill="url(#ht-emblem-core)" />
              <g filter="url(#ht-fire-edge)">
                <circle
                  cx="280"
                  cy="280"
                  r="170"
                  stroke="url(#ht-emblem-hot)"
                  strokeWidth="22"
                  opacity="0.72"
                />
                <path
                  d="M312 174 L340 174 L340 296 L366 296 L366 324 L340 324 L340 384 L306 384 L306 324 L204 324 L204 296 L290 174 Z M304 214 L242 296 L304 296 Z"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="12"
                  opacity="0.68"
                />
              </g>
              {/* Crisp readable molten '4' inner core on top of turbulent flames */}
              <circle cx="280" cy="280" r="168" stroke="url(#ht-emblem-hot)" strokeWidth="6" />
              <path
                d="M312 174 L340 174 L340 296 L366 296 L366 324 L340 324 L340 384 L306 384 L306 324 L204 324 L204 296 L290 174 Z M304 214 L242 296 L304 296 Z"
                fill="url(#ht-emblem-hot)"
                fillOpacity="0.22"
                stroke="#FFF9ED"
                strokeWidth="2"
              />
            </g>
          </svg>
        </div>

        {/* Rising ember pool — opacity 0 at FLAME OFF */}
        <div className={styles.emberField}>
          {Array.from({ length: MAX_EMBERS }).map((_, i) => (
            <span
              key={i}
              ref={(el) => {
                emberRefs.current[i] = el;
              }}
              className={styles.ember}
            />
          ))}
        </div>

        <div ref={flashRef} className={styles.ignitionFlash} />
      </div>

      {/* Stage-wide fireball, hand ignition & cursor-trail overlay */}
      <div ref={fxStageRef} aria-hidden="true" className={styles.fxStage}>
        <div ref={trailRef} className={styles.cursorTrail} />
        <div ref={handLeftRef} className={styles.handBurst} />
        <div ref={handRightRef} className={styles.handBurst} />

        {Array.from({ length: MAX_PROJECTILES }).map((_, i) => (
          <div
            key={`p-${i}`}
            ref={(el) => {
              projRefs.current[i] = el;
            }}
            className={styles.projectile}
          >
            <div className={styles.projectileTailOuter} />
            <div className={styles.projectileTailInner} />
            <div className={styles.projectileEnvelope} />
          </div>
        ))}

        {Array.from({ length: MAX_PROJECTILES }).map((_, i) => (
          <div
            key={`i-${i}`}
            ref={(el) => {
              impactRefs.current[i] = el;
            }}
            className={styles.impact}
          >
            <div className={styles.impactCore} />
            <div className={styles.impactRing} />
            <svg viewBox="0 0 120 120" fill="none" className={styles.impactSparks} aria-hidden="true">
              <line x1="60" y1="6" x2="60" y2="24" stroke="#FFF1C2" strokeWidth="2" strokeLinecap="round" />
              <line x1="60" y1="96" x2="60" y2="114" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
              <line x1="6" y1="60" x2="24" y2="60" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
              <line x1="96" y1="60" x2="114" y2="60" stroke="#FFF1C2" strokeWidth="2" strokeLinecap="round" />
              <line x1="22" y1="22" x2="34" y2="34" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="86" y1="86" x2="98" y2="98" stroke="#EA580C" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="98" y1="22" x2="86" y2="34" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="34" y1="86" x2="22" y2="98" stroke="#F97316" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
        ))}
      </div>

      {/* Spacious, accessible activation controls outside aria-hidden */}
      <div className={styles.controls}>
        {isIgnited && (
          <span className={styles.hint}>
            {isTouch ? "Tap to unleash fire" : "Click to unleash fire"}
          </span>
        )}
        <div className={styles.buttonRow}>
          <button
            type="button"
            onClick={toggleFlame}
            aria-pressed={isActive}
            className={`${styles.flameBtn} ${isActive ? styles.flameBtnActive : ""}`}
          >
            <svg width="13" height="15" viewBox="0 0 14 16" fill="none" aria-hidden="true">
              <path
                d="M7.8 0.6C8.1 3.3 10.6 4.7 11.9 7.1C13.4 9.7 12.2 14.3 7.1 15.1C2.3 14.8 0.6 10.9 1.9 7.4C2.4 6 3.5 5 4.2 3.8C4.4 5.2 5.3 6 6.2 6.4C5.4 4.1 6.2 2.2 7.8 0.6Z"
                fill="currentColor"
              />
            </svg>
            {isActive ? "Flame Off" : "Flame On!"}
          </button>
        </div>
        <div className={styles.thermalBox}>
          <div className={styles.thermalRow}>
            <span>Thermal Intensity</span>
            <span ref={thermalPctRef} className={styles.thermalPct}>0%</span>
          </div>
          <div className={styles.thermalTrack} aria-hidden="true">
            <div ref={thermalFillRef} className={styles.thermalFill} />
          </div>
        </div>
      </div>
    </>
  );
}
