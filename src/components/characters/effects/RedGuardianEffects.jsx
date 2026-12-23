"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import guardianStar from "../../../../public/images/characters/red-guardian/effects/guardian-star.webp";
import styles from "./RedGuardianEffects.module.css";

// Deterministic sparse floating dust motes (16 desktop / 10 tablet / 6 mobile).
const DUST = [
  { x: 52, y: 20, s: 2.5, brass: true, dur: 6.8, dx: 6, dy: -16 },
  { x: 65, y: 32, s: 2, brass: false, dur: 6.2, dx: -7, dy: -14 },
  { x: 79, y: 22, s: 2.5, brass: true, dur: 7.0, dx: 5, dy: -18 },
  { x: 86, y: 42, s: 2, brass: false, dur: 5.9, dx: -8, dy: -14 },
  { x: 56, y: 58, s: 2, brass: false, dur: 6.6, dx: 6, dy: -12 },
  { x: 84, y: 64, s: 2.5, brass: true, dur: 6.4, dx: -5, dy: -15 },
  // 7–10 (hidden on mobile)
  { x: 48, y: 38, s: 2, brass: false, dur: 6.5, dx: 5, dy: -14 },
  { x: 92, y: 30, s: 2, brass: true, dur: 6.1, dx: -5, dy: -16 },
  { x: 54, y: 74, s: 2, brass: false, dur: 6.9, dx: 6, dy: -12 },
  { x: 88, y: 76, s: 2, brass: false, dur: 6.3, dx: -4, dy: -14 },
  // 11–16 (desktop only)
  { x: 45, y: 24, s: 2, brass: false, dur: 7.2, dx: 5, dy: -13 },
  { x: 94, y: 48, s: 2, brass: false, dur: 6.4, dx: -6, dy: -14 },
  { x: 50, y: 66, s: 2, brass: true, dur: 6.0, dx: 5, dy: -12 },
  { x: 74, y: 82, s: 2.5, brass: false, dur: 6.2, dx: -5, dy: -14 },
  { x: 60, y: 16, s: 2, brass: false, dur: 6.8, dx: 4, dy: -10 },
  { x: 90, y: 58, s: 2, brass: true, dur: 5.8, dx: -5, dy: -15 },
];

export default function RedGuardianEffects() {
  const rootRef = useRef(null);
  const raysRef = useRef(null);
  const starRef = useRef(null);
  const starSweepRef = useRef(null);
  const starHaloRef = useRef(null);
  const speckRefs = useRef([]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const specks = speckRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      // RETURN OF THE LEGEND — deliberate, heavy monumental wipe (no spinning or fracturing)
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (raysRef.current) {
        entranceTl.fromTo(
          raysRef.current,
          { opacity: 0 },
          { opacity: 0.44, duration: 0.8 },
          0.08
        );
      }

      if (starRef.current) {
        entranceTl.fromTo(
          starRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.35 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.82 },
          0.22
        );
      }

      if (starHaloRef.current) {
        entranceTl.fromTo(
          starHaloRef.current,
          { opacity: 0, scale: 0.9 },
          { opacity: 0.72, scale: 1, duration: 0.9 },
          0.26
        );
      }

      if (starSweepRef.current) {
        entranceTl.fromTo(
          starSweepRef.current,
          { xPercent: -48, opacity: 0 },
          { xPercent: 48, opacity: 0.56, duration: 0.95, ease: "sine.inOut" },
          0.42
        );
        entranceTl.to(starSweepRef.current, { opacity: 0.14, duration: 0.4 }, 1.25);
      }

      const ambientTweens = [];

      if (starSweepRef.current) {
        ambientTweens.push(
          gsap.fromTo(
            starSweepRef.current,
            { xPercent: -48, opacity: 0.08 },
            {
              xPercent: 48,
              opacity: 0.42,
              duration: 2.8,
              repeat: -1,
              repeatDelay: 7.2,
              delay: 3.4,
              ease: "sine.inOut",
            }
          )
        );
      }

      if (starHaloRef.current) {
        ambientTweens.push(
          gsap.to(starHaloRef.current, {
            opacity: 0.48,
            duration: 4.6,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: 1.4,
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
              opacity: d.brass ? 0.58 : 0.56,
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
      <div className={styles.monumentGrade} />
      <div ref={raysRef} className={styles.constructivistRays} />

      {/* THE CRIMSON STAR — monumental intact five-pointed star behind Red Guardian */}
      <div className={styles.starStage} data-depth="-3">
        <div ref={starHaloRef} className={styles.starHalo} />
        <div ref={starRef} className={styles.starClip}>
          <Image
            src={guardianStar}
            alt=""
            fill
            sizes="(max-width: 639px) 76vw, 44vw"
            className={styles.starImg}
          />
          <div ref={starSweepRef} className={styles.starSweep} />
        </div>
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
              key={`rg-dust-${idx}`}
              ref={(el) => {
                speckRefs.current[idx] = el;
              }}
              className={`${styles.speck} ${d.brass ? styles.speckBrass : styles.speckIvory} ${vis}`}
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
