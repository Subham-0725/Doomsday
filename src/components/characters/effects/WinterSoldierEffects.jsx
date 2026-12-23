"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./WinterSoldierEffects.module.css";

// 8 irregular fracture slices separating the HYDRA emblem ("Broken Programming").
// Prepared cleanly with slice metadata for future Phase 2 Declassified memory states.
const HYDRA_SLICES = [
  {
    id: "h-1",
    clip: "polygon(0% 0%, 42% 0%, 36% 32%, 0% 42%)",
    dx: -16,
    dy: -10,
    rot: -2.4,
  },
  {
    id: "h-2",
    clip: "polygon(42% 0%, 76% 0%, 66% 28%, 36% 32%)",
    dx: 4,
    dy: -14,
    rot: 1.5,
  },
  {
    id: "h-3",
    clip: "polygon(76% 0%, 100% 0%, 100% 44%, 66% 28%)",
    dx: 18,
    dy: -8,
    rot: 2.6,
  },
  {
    id: "h-4",
    clip: "polygon(0% 42%, 36% 32%, 44% 62%, 0% 72%)",
    dx: -20,
    dy: 4,
    rot: -1.8,
  },
  {
    id: "h-5",
    clip: "polygon(36% 32%, 66% 28%, 62% 66%, 44% 62%)",
    dx: 0,
    dy: 0,
    rot: -0.6,
  },
  {
    id: "h-6",
    clip: "polygon(66% 28%, 100% 44%, 100% 74%, 62% 66%)",
    dx: 22,
    dy: 6,
    rot: 2.1,
  },
  {
    id: "h-7",
    clip: "polygon(0% 72%, 44% 62%, 52% 100%, 0% 100%)",
    dx: -12,
    dy: 14,
    rot: -2.2,
  },
  {
    id: "h-8",
    clip: "polygon(44% 62%, 62% 66%, 100% 74%, 100% 100%, 52% 100%)",
    dx: 14,
    dy: 16,
    rot: 1.9,
  },
];

// Deterministic atmospheric dust motes (20 desktop / 12 tablet / 8 mobile).
const DUST = [
  { x: 52, y: 20, s: 2.5, crimson: false, dur: 6.2, dx: 8, dy: -18 },
  { x: 64, y: 30, s: 2, crimson: true, dur: 5.8, dx: -7, dy: -14 },
  { x: 78, y: 24, s: 2.5, crimson: false, dur: 6.6, dx: 6, dy: -20 },
  { x: 86, y: 38, s: 2, crimson: false, dur: 5.4, dx: -9, dy: -16 },
  { x: 56, y: 54, s: 2, crimson: true, dur: 6.8, dx: 7, dy: -14 },
  { x: 82, y: 58, s: 2.5, crimson: false, dur: 6.0, dx: -6, dy: -18 },
  { x: 68, y: 70, s: 2, crimson: false, dur: 6.4, dx: 5, dy: -12 },
  { x: 90, y: 66, s: 2, crimson: true, dur: 5.6, dx: -8, dy: -16 },
  // 9–12 (hidden on mobile)
  { x: 48, y: 36, s: 2, crimson: false, dur: 6.3, dx: 6, dy: -14 },
  { x: 92, y: 28, s: 2, crimson: false, dur: 6.1, dx: -5, dy: -16 },
  { x: 54, y: 76, s: 2.5, crimson: false, dur: 6.7, dx: 7, dy: -12 },
  { x: 84, y: 78, s: 2, crimson: true, dur: 5.9, dx: -6, dy: -15 },
  // 13–20 (desktop only)
  { x: 44, y: 22, s: 2, crimson: false, dur: 7.0, dx: 5, dy: -14 },
  { x: 94, y: 46, s: 2, crimson: false, dur: 6.2, dx: -7, dy: -16 },
  { x: 50, y: 66, s: 2, crimson: false, dur: 5.7, dx: 6, dy: -14 },
  { x: 88, y: 74, s: 2, crimson: false, dur: 6.5, dx: -5, dy: -12 },
  { x: 60, y: 16, s: 2, crimson: false, dur: 6.4, dx: 4, dy: -10 },
  { x: 75, y: 82, s: 2.5, crimson: false, dur: 6.0, dx: -6, dy: -14 },
  { x: 42, y: 48, s: 2, crimson: false, dur: 6.8, dx: 7, dy: -12 },
  { x: 95, y: 60, s: 2, crimson: true, dur: 5.5, dx: -6, dy: -16 },
];

export default function WinterSoldierEffects() {
  const rootRef = useRef(null);
  const sliceRefs = useRef([]);
  const breachGlowRef = useRef(null);
  const emergencyRef = useRef(null);
  const speckRefs = useRef([]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const slices = sliceRefs.current.slice();
    const specks = speckRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Stage 3: Break HYDRA emblem into fractured resting offsets
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      slices.forEach((el, idx) => {
        if (!el) return;
        const cfg = HYDRA_SLICES[idx];
        if (!cfg) return;
        entranceTl.fromTo(
          el,
          { opacity: 0, x: 0, y: 0, rotation: 0 },
          {
            opacity: 1,
            x: cfg.dx,
            y: cfg.dy,
            rotation: cfg.rot,
            duration: 0.72,
          },
          0.18 + idx * 0.035
        );
      });

      if (breachGlowRef.current) {
        entranceTl.fromTo(
          breachGlowRef.current,
          { opacity: 0, scale: 0.86 },
          { opacity: 0.56, scale: 1, duration: 0.8 },
          0.22
        );
      }

      const ambientTweens = [];

      if (emergencyRef.current) {
        ambientTweens.push(
          gsap.fromTo(
            emergencyRef.current,
            { opacity: 0.22 },
            {
              opacity: 0.52,
              duration: 4.2,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      }

      if (breachGlowRef.current) {
        ambientTweens.push(
          gsap.to(breachGlowRef.current, {
            opacity: 0.36,
            duration: 3.8,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: 1.1,
          })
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
        ambientTweens.forEach((tw) => tw.kill());
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={rootRef} className={styles.wrapper} aria-hidden="true">
      <div className={styles.facilityGrade} />
      <div ref={emergencyRef} className={styles.emergencyPulse} />
      <p className={styles.archiveMark}>FILE: NA-001 · ASSET DECOMMISSIONED</p>

      {/* BROKEN PROGRAMMING — fractured HYDRA emblem */}
      <div className={styles.hydraStage} data-depth="-3">
        <div ref={breachGlowRef} className={styles.hydraBreachGlow} />
        {HYDRA_SLICES.map((slice, idx) => (
          <div
            key={slice.id}
            ref={(el) => {
              sliceRefs.current[idx] = el;
            }}
            data-hydra-slice={slice.id}
            className={styles.hydraSlice}
            style={{ clipPath: slice.clip }}
          >
            <Image
              src="/images/characters/winter-soldier/effects/hydra-emblem.webp"
              alt=""
              fill
              sizes="(max-width: 639px) 80vw, 44vw"
              className={styles.hydraImg}
            />
          </div>
        ))}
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
              key={`ws-dust-${idx}`}
              ref={(el) => {
                speckRefs.current[idx] = el;
              }}
              className={`${styles.speck} ${d.crimson ? styles.speckCrimson : styles.speckSilver} ${vis}`}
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
