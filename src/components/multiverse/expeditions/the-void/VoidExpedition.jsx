"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./VoidExpedition.module.css";

// Minimal sparse CSS dust specks — zero WebGL overhead, zero DOM spam.
const DUST_SPECKS = [
  { left: "14%", top: "68%", size: 2.5, dur: "22s", delay: "-4s" },
  { left: "28%", top: "76%", size: 2, dur: "19s", delay: "-9s" },
  { left: "42%", top: "62%", size: 3, dur: "25s", delay: "-13s" },
  { left: "58%", top: "74%", size: 2, dur: "21s", delay: "-2s" },
  { left: "71%", top: "66%", size: 2.5, dur: "24s", delay: "-11s" },
  { left: "84%", top: "78%", size: 2, dur: "20s", delay: "-7s" },
  { left: "92%", top: "58%", size: 2.5, dur: "23s", delay: "-15s" },
];

// Purely environmental cinematic Void expedition — no characters, no selector, no WebGL loop.
export default function VoidExpedition({
  config,
  reducedMotion = false,
  onReturnToNexus,
}) {
  const rootRef = useRef(null);

  // Restrained Temporal Ruin typography reveal (~1.4s total, runs once per entry).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set("[data-void-stage], [data-void-rule], [data-void-mask]", {
          opacity: 1,
          y: 0,
          scaleX: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        });
        return;
      }

      const tl = gsap.timeline();

      // Stage 01–02: Expedition & location designations
      tl.fromTo(
        "[data-void-stage='meta']",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: "power2.out" },
        0.15
      )
        // Stage 03: Oxidized rust accent rule
        .fromTo(
          "[data-void-rule]",
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.65, ease: "power3.out" },
          0.32
        )
        // Stage 04: BEYOND THE + TIMELINES controlled vertical mask reveal
        .fromTo(
          "[data-void-mask='top']",
          { opacity: 0, y: 18, clipPath: "inset(100% 0% 0% 0%)" },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.62,
            ease: "power3.out",
          },
          0.42
        )
        .fromTo(
          "[data-void-mask='main']",
          { opacity: 0, y: 20, clipPath: "inset(100% 0% 0% 0%)" },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.72,
            ease: "power3.out",
          },
          0.54
        )
        // Stage 05: Narrative subtitle, location label, description
        .fromTo(
          "[data-void-stage='narrative']",
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.62, stagger: 0.08, ease: "power2.out" },
          0.78
        )
        // Stage 06: Return action
        .fromTo(
          "[data-void-stage='action']",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          1.05
        );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={rootRef}
      className={styles.stage}
      role="region"
      aria-label="The Void — Beyond the Timelines"
    >
      {/* Full-screen natural wasteland artwork featuring Alioth */}
      <div className={styles.backdrop} aria-hidden="true">
        <div
          className={`${styles.envWrap} ${
            reducedMotion ? "" : styles.envBreathe
          }`}
        >
          <Image
            src={config.environmentImage}
            alt="The Void wasteland beneath Alioth's violet storm clouds"
            fill
            priority
            sizes="100vw"
            className={styles.envImg}
          />
        </div>

        {/* Layer 01: Occasional localized distant storm glow near Alioth */}
        {!reducedMotion && <div className={styles.distantStorm} />}

        {/* Layer 02: Soft midground drifting haze */}
        {!reducedMotion && <div className={styles.midHaze} />}

        {/* Layer 03: Low ground-level mist & sparse airborne dust */}
        {!reducedMotion && <div className={styles.groundMist} />}
        {!reducedMotion && (
          <div className={styles.dustField}>
            {DUST_SPECKS.map((speck, i) => (
              <span
                key={i}
                className={styles.dustSpeck}
                style={{
                  left: speck.left,
                  top: speck.top,
                  width: `${speck.size}px`,
                  height: `${speck.size}px`,
                  animationDuration: speck.dur,
                  animationDelay: speck.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* Localized contrast gradient strongest behind left text, clearing completely toward Alioth */}
        <div className={styles.localizedScrim} />
      </div>

      {/* Subtle inline SVG erosion filter applied exclusively to TIMELINES lettering */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <filter id="voidTemporalErosion">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.68"
              numOctaves="2"
              seed="7"
              result="grain"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.22 0.84"
              in="grain"
              result="erosionMask"
            />
            <feComposite in="SourceGraphic" in2="erosionMask" operator="in" />
          </filter>
        </defs>
      </svg>

      {/* Left-aligned Temporal Ruin editorial composition — right side left open for Alioth & ruins */}
      <div className={styles.layout}>
        <div className={styles.copyCol}>
          <div className={styles.regRow} data-void-stage="meta">
            <span className={styles.regTick} aria-hidden="true" />
            <p className={`type-label ${styles.expeditionMeta}`}>
              {config.designation}
            </p>
          </div>
          <p className={styles.realityMeta} data-void-stage="meta">
            {config.realityLabel}
          </p>
          <span className={styles.rustRule} data-void-rule aria-hidden="true" />

          <h1 className={`type-chapter-heading ${styles.heading}`}>
            <span className={styles.headingTop} data-void-mask="top">
              {config.titleTop}
            </span>
            <span className={styles.headingMain} data-void-mask="main">
              {config.titleMain}
            </span>
          </h1>

          <p className={`type-narrative ${styles.subtitle}`} data-void-stage="narrative">
            {config.subtitle}
          </p>
          <p className={styles.locationMeta} data-void-stage="narrative">
            {config.location}
          </p>
          <p className={`type-body ${styles.narrative}`} data-void-stage="narrative">
            {config.narrative}
          </p>

          <div className={styles.primaryActions} data-void-stage="action">
            <button
              type="button"
              onClick={onReturnToNexus}
              className={`type-label ${styles.returnBtn}`}
            >
              Return to Void Overview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
