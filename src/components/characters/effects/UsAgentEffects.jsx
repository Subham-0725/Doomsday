"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import brokenShield from "../../../../public/images/characters/us-agent/effects/broken-shield.webp";
import styles from "./UsAgentEffects.module.css";

// Deterministic sparse battlefield dust (16 desktop / 10 tablet / 6 mobile).
const DUST = [
  { x: 52, y: 22, s: 2.5, burgundy: false, dur: 6.4, dx: 7, dy: -15 },
  { x: 64, y: 34, s: 2, burgundy: true, dur: 6.0, dx: -6, dy: -14 },
  { x: 78, y: 24, s: 2.5, burgundy: false, dur: 6.8, dx: 5, dy: -16 },
  { x: 86, y: 42, s: 2, burgundy: false, dur: 5.8, dx: -8, dy: -13 },
  { x: 56, y: 58, s: 2, burgundy: false, dur: 6.5, dx: 6, dy: -12 },
  { x: 84, y: 64, s: 2.5, burgundy: true, dur: 6.2, dx: -5, dy: -14 },
  // 7–10 (hidden on mobile)
  { x: 48, y: 38, s: 2, burgundy: false, dur: 6.4, dx: 5, dy: -13 },
  { x: 92, y: 30, s: 2, burgundy: false, dur: 6.1, dx: -5, dy: -15 },
  { x: 54, y: 74, s: 2, burgundy: false, dur: 6.9, dx: 6, dy: -11 },
  { x: 88, y: 76, s: 2, burgundy: true, dur: 5.9, dx: -4, dy: -14 },
  // 11–16 (desktop only)
  { x: 45, y: 26, s: 2, burgundy: false, dur: 7.1, dx: 5, dy: -12 },
  { x: 94, y: 48, s: 2, burgundy: false, dur: 6.3, dx: -6, dy: -14 },
  { x: 50, y: 66, s: 2, burgundy: false, dur: 6.0, dx: 5, dy: -12 },
  { x: 74, y: 82, s: 2.5, burgundy: false, dur: 6.2, dx: -5, dy: -13 },
  { x: 60, y: 16, s: 2, burgundy: false, dur: 6.7, dx: 4, dy: -10 },
  { x: 90, y: 58, s: 2, burgundy: true, dur: 5.7, dx: -5, dy: -14 },
];

export default function UsAgentEffects() {
  const rootRef = useRef(null);
  const shieldRef = useRef(null);
  const shieldSweepRef = useRef(null);
  const shieldAuraRef = useRef(null);
  const sparkRef = useRef(null);
  const speckRefs = useRef([]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const specks = speckRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // THE WEIGHT OF THE SHIELD — sharp, controlled directional metallic wipe (stationary emblem)
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (shieldRef.current) {
        entranceTl.fromTo(
          shieldRef.current,
          { clipPath: "inset(0% 100% 0% 0%)", opacity: 0.35 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.68 },
          0.2
        );
      }

      if (shieldAuraRef.current) {
        entranceTl.fromTo(
          shieldAuraRef.current,
          { opacity: 0, scale: 0.92 },
          { opacity: 0.72, scale: 1, duration: 0.78 },
          0.24
        );
      }

      if (shieldSweepRef.current) {
        entranceTl.fromTo(
          shieldSweepRef.current,
          { xPercent: -52, opacity: 0 },
          { xPercent: 52, opacity: 0.64, duration: 0.74, ease: "power2.out" },
          0.34
        );
        entranceTl.to(shieldSweepRef.current, { opacity: 0.1, duration: 0.34 }, 0.96);
      }

      // Brief one-time edge glint near the jagged upper-right tear during entrance only.
      if (sparkRef.current) {
        entranceTl.fromTo(
          sparkRef.current,
          { opacity: 0, scale: 0.6, x: 0, y: 0 },
          { opacity: 0.92, scale: 1.3, x: 14, y: -12, duration: 0.14, ease: "power2.out" },
          0.56
        );
        entranceTl.to(
          sparkRef.current,
          { opacity: 0, scale: 0.2, x: 28, y: -22, duration: 0.28, ease: "power2.in" },
          0.7
        );
      }

      const ambientTweens = [];

      if (shieldSweepRef.current) {
        ambientTweens.push(
          gsap.fromTo(
            shieldSweepRef.current,
            { xPercent: -52, opacity: 0.06 },
            {
              xPercent: 52,
              opacity: 0.38,
              duration: 2.5,
              repeat: -1,
              repeatDelay: 7.8,
              delay: 3.2,
              ease: "sine.inOut",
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
              opacity: d.burgundy ? 0.56 : 0.6,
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
      <div className={styles.dutyGrade} />

      {/* THE BROKEN OATH — stationary fractured shield behind John Walker */}
      <div className={styles.shieldStage} data-depth="-3">
        <div ref={shieldAuraRef} className={styles.shieldAura} />
        <div ref={shieldRef} className={styles.shieldClip}>
          <Image
            src={brokenShield}
            alt=""
            fill
            sizes="(max-width: 639px) 78vw, 44vw"
            className={styles.shieldImg}
          />
          <div ref={shieldSweepRef} className={styles.shieldSweep} />
        </div>
        <span ref={sparkRef} className={styles.edgeSpark} />
      </div>

      <div className={styles.groundShadow} />

      <div className={styles.dust}>
        {DUST.map((d, idx) => {
          const vis =
            idx >= 10
              ? styles.speckTabletHide
              : idx >= 6
                ? styles.speckMobileHide
                : "";
          return (
            <span
              key={`ua-dust-${idx}`}
              ref={(el) => {
                speckRefs.current[idx] = el;
              }}
              className={`${styles.speck} ${d.burgundy ? styles.speckBurgundy : styles.speckSteel} ${vis}`}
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
