"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./YelenaBelovaEffects.module.css";

// Deterministic sparse covert dust motes (18 desktop / 12 tablet / 8 mobile).
const DUST = [
  { x: 52, y: 22, s: 2.5, crimson: false, dur: 6.2, dx: 7, dy: -16 },
  { x: 64, y: 32, s: 2, crimson: true, dur: 5.8, dx: -6, dy: -14 },
  { x: 78, y: 24, s: 2.5, crimson: false, dur: 6.4, dx: 5, dy: -18 },
  { x: 86, y: 40, s: 2, crimson: false, dur: 5.6, dx: -8, dy: -15 },
  { x: 56, y: 56, s: 2, crimson: false, dur: 6.8, dx: 6, dy: -14 },
  { x: 82, y: 60, s: 2.5, crimson: false, dur: 6.0, dx: -5, dy: -16 },
  { x: 68, y: 72, s: 2, crimson: true, dur: 6.4, dx: 5, dy: -12 },
  { x: 90, y: 66, s: 2, crimson: false, dur: 5.7, dx: -7, dy: -15 },
  // 9–12 (hidden on mobile)
  { x: 48, y: 38, s: 2, crimson: false, dur: 6.3, dx: 6, dy: -14 },
  { x: 92, y: 28, s: 2, crimson: false, dur: 6.1, dx: -5, dy: -16 },
  { x: 54, y: 76, s: 2, crimson: false, dur: 6.7, dx: 6, dy: -12 },
  { x: 84, y: 78, s: 2, crimson: true, dur: 5.9, dx: -5, dy: -14 },
  // 13–18 (desktop only)
  { x: 44, y: 24, s: 2, crimson: false, dur: 7.0, dx: 5, dy: -14 },
  { x: 94, y: 46, s: 2, crimson: false, dur: 6.2, dx: -6, dy: -15 },
  { x: 50, y: 66, s: 2, crimson: false, dur: 5.7, dx: 5, dy: -13 },
  { x: 88, y: 74, s: 2, crimson: false, dur: 6.5, dx: -4, dy: -12 },
  { x: 60, y: 16, s: 2, crimson: false, dur: 6.4, dx: 4, dy: -10 },
  { x: 75, y: 82, s: 2, crimson: false, dur: 6.0, dx: -5, dy: -14 },
];

export default function YelenaBelovaEffects() {
  const rootRef = useRef(null);
  const emblemRef = useRef(null);
  const reticleRef = useRef(null);
  const scanBandRef = useRef(null);
  const securityDotRef = useRef(null);
  const speckRefs = useRef([]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const specks = speckRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // SILENT INFILTRATION — intact emblem wipe + surveillance sweep (no fracturing!)
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (emblemRef.current) {
        entranceTl.fromTo(
          emblemRef.current,
          { clipPath: "inset(0 100% 0 0)", opacity: 0.25 },
          { clipPath: "inset(0 0% 0 0)", opacity: 1, duration: 0.68 },
          0.24
        );
      }

      if (reticleRef.current) {
        entranceTl.fromTo(
          reticleRef.current,
          { opacity: 0, scale: 0.94 },
          { opacity: 0.64, scale: 1, duration: 0.56 },
          0.34
        );
      }

      if (scanBandRef.current) {
        entranceTl
          .fromTo(
            scanBandRef.current,
            { top: "8%", opacity: 0 },
            { opacity: 0.92, duration: 0.16, ease: "power2.out" },
            0.12
          )
          .to(
            scanBandRef.current,
            { top: "88%", duration: 0.95, ease: "sine.inOut" },
            0.12
          )
          .to(
            scanBandRef.current,
            { opacity: 0, duration: 0.22, ease: "power2.in" },
            0.96
          );
      }

      // Occasional restrained ambient surveillance scan around the emblem
      const ambientScanTl = gsap.timeline({ repeat: -1, repeatDelay: 7.5, delay: 4.0 });
      if (scanBandRef.current) {
        ambientScanTl
          .fromTo(
            scanBandRef.current,
            { top: "10%", opacity: 0 },
            { opacity: 0.48, duration: 0.22, ease: "power2.out" },
            0
          )
          .to(scanBandRef.current, { top: "84%", duration: 1.5, ease: "sine.inOut" }, 0)
          .to(scanBandRef.current, { opacity: 0, duration: 0.26, ease: "power2.in" }, 1.32);
      }

      const ambientTweens = [];

      if (securityDotRef.current) {
        ambientTweens.push(
          gsap.fromTo(
            securityDotRef.current,
            { opacity: 0.3 },
            {
              opacity: 1,
              duration: 2.6,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      }

      specks.forEach((el, idx) => {
        if (!el) return;
        const d = DUST[idx];
        if (!d) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.12, x: 0, y: 0 },
            {
              opacity: d.crimson ? 0.56 : 0.62,
              x: d.dx,
              y: d.dy,
              duration: d.dur,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      });

      let visible = true;
      const sync = () => {
        const paused = !visible || document.hidden;
        entranceTl.paused(paused);
        ambientScanTl.paused(paused);
        ambientTweens.forEach((tw) => tw.paused(paused));
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(root);
      document.addEventListener("visibilitychange", sync);

      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        entranceTl.kill();
        ambientScanTl.kill();
        ambientTweens.forEach((tw) => tw.kill());
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={rootRef} className={styles.wrapper} aria-hidden="true">
      <div className={styles.opsGrade} />
      <span ref={securityDotRef} className={styles.securityDot} />
      <p className={styles.tacticalCode}>OP-025 · COVERT ACTIVE</p>

      {/* THE WIDOW'S MARK — intact metallic hourglass emblem + restrained tactical brackets */}
      <div className={styles.emblemStage} data-depth="-3">
        <svg viewBox="0 0 400 400" fill="none" className={styles.emblemSvg}>
          <defs>
            <linearGradient id="widow-crimson" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0.92" />
              <stop offset="48%" stopColor="#991B1B" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#450A0A" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="widow-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F2EEE4" stopOpacity="0.58" />
              <stop offset="50%" stopColor="#B5C2A0" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#354A32" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          {/* Subtle asymmetrical surveillance calibration brackets */}
          <g ref={reticleRef} opacity="0.58">
            <path d="M200 18 A182 182 0 0 1 364 116" stroke="#70845A" strokeWidth="1" strokeDasharray="6 8" opacity="0.65" />
            <path d="M200 382 A182 182 0 0 1 36 284" stroke="#70845A" strokeWidth="1" strokeDasharray="6 8" opacity="0.65" />
            <path d="M24 148 L24 128 L44 128" stroke="#B5C2A0" strokeWidth="1.2" opacity="0.7" />
            <path d="M376 252 L376 272 L356 272" stroke="#B5C2A0" strokeWidth="1.2" opacity="0.7" />
            <line x1="8" y1="200" x2="36" y2="200" stroke="#70845A" strokeWidth="1" opacity="0.55" />
            <line x1="364" y1="200" x2="392" y2="200" stroke="#70845A" strokeWidth="1" opacity="0.55" />
          </g>

          {/* Intact metallic Black Widow hourglass emblem */}
          <g ref={emblemRef}>
            <circle
              cx="200"
              cy="200"
              r="142"
              fill="rgba(8, 12, 9, 0.72)"
              stroke="url(#widow-rim)"
              strokeWidth="12"
            />
            <circle
              cx="200"
              cy="200"
              r="134"
              stroke="rgba(153, 27, 27, 0.44)"
              strokeWidth="1.5"
            />
            <polygon
              points="134,102 266,102 214,200 266,298 134,298 186,200"
              fill="url(#widow-crimson)"
              stroke="rgba(242, 238, 228, 0.36)"
              strokeWidth="1.8"
            />
            {/* Restrained metallic diagonal reflection highlight */}
            <polygon
              points="146,108 184,108 202,188 188,188"
              fill="#F2EEE4"
              opacity="0.14"
            />
          </g>
        </svg>

        <div ref={scanBandRef} className={styles.scanBand} />
      </div>

      <div className={styles.groundShadow} />

      <div className={styles.dust}>
        {DUST.map((d, idx) => {
          const vis =
            idx >= 12
              ? styles.speckTabletHide
              : idx >= 8
                ? styles.speckMobileHide
                : "";
          return (
            <span
              key={`yb-dust-${idx}`}
              ref={(el) => {
                speckRefs.current[idx] = el;
              }}
              className={`${styles.speck} ${d.crimson ? styles.speckCrimson : styles.speckOlive} ${vis}`}
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.s}px`,
                height: `${d.s}px`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
