"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./GhostEffects.module.css";

// Deterministic sparse molecular particles (16 desktop / 10 tablet / 6 mobile).
const PARTICLES = [
  { x: 56, y: 20, s: 2.2, cyan: true, dur: 6.2, dx: 7, dy: -16 },
  { x: 66, y: 34, s: 2, cyan: false, dur: 5.8, dx: -8, dy: -13 },
  { x: 76, y: 24, s: 2.4, cyan: true, dur: 6.6, dx: 6, dy: -15 },
  { x: 84, y: 44, s: 1.8, cyan: false, dur: 5.6, dx: -6, dy: -12 },
  { x: 58, y: 58, s: 2, cyan: true, dur: 6.4, dx: 8, dy: -14 },
  { x: 80, y: 66, s: 2.2, cyan: false, dur: 6.0, dx: -5, dy: -15 },
  // 7–10 (hidden on mobile)
  { x: 50, y: 38, s: 1.8, cyan: false, dur: 6.3, dx: 5, dy: -12 },
  { x: 88, y: 30, s: 2, cyan: true, dur: 5.9, dx: -6, dy: -14 },
  { x: 54, y: 74, s: 2, cyan: false, dur: 6.7, dx: 6, dy: -11 },
  { x: 85, y: 76, s: 2.2, cyan: true, dur: 6.1, dx: -5, dy: -13 },
  // 11–16 (desktop only)
  { x: 47, y: 26, s: 1.8, cyan: false, dur: 7.0, dx: 5, dy: -12 },
  { x: 92, y: 48, s: 1.8, cyan: false, dur: 6.2, dx: -6, dy: -14 },
  { x: 52, y: 64, s: 2, cyan: true, dur: 5.9, dx: 5, dy: -12 },
  { x: 72, y: 82, s: 2.2, cyan: false, dur: 6.3, dx: -5, dy: -13 },
  { x: 62, y: 14, s: 1.8, cyan: true, dur: 6.8, dx: 4, dy: -10 },
  { x: 89, y: 60, s: 2, cyan: false, dur: 5.7, dx: -5, dy: -14 },
];

export default function GhostEffects() {
  const rootRef = useRef(null);
  const haloRef = useRef(null);
  const refractionRef = useRef(null);
  const fogRef = useRef(null);
  const speckRefs = useRef([]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const poster = root.closest("section");
    const speckEls = speckRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      let instabilityCall = null;
      let activeEventTl = null;
      let disposed = false;

      // Query sibling Ghost layers inside the shared poster section once.
      const nearEcho = poster?.querySelector("[data-ghost-echo='near']");
      const farEcho = poster?.querySelector("[data-ghost-echo='far']");
      const fragEcho = poster?.querySelector("[data-ghost-echo='frag']");
      const primaryFigure = poster?.querySelector("[data-ghost-primary]");
      const typeHeading = poster?.querySelector("[data-ghost-type]");

      // Coordinated 2.5–3.0s MATERIALIZATION entrance timeline
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Stage 1 — Quantum Disturbance (0.00–0.45s)
      if (haloRef.current) {
        entranceTl.fromTo(
          haloRef.current,
          { opacity: 0, scale: 0.92 },
          { opacity: 0.68, scale: 1.02, duration: 0.45 },
          0
        );
      }
      if (fogRef.current) {
        entranceTl.fromTo(
          fogRef.current,
          { opacity: 0.14, y: 12 },
          { opacity: 0.72, y: 0, duration: 0.9 },
          0.08
        );
      }

      // Stage 2 — Spectral Presence (0.30–0.95s): echoes materialize first
      if (farEcho) {
        entranceTl.fromTo(
          farEcho,
          { opacity: 0, x: 58, y: 12, scale: 0.95 },
          { opacity: 0.22, x: 42, y: 8, scale: 0.965, duration: 0.55 },
          0.26
        );
      }
      if (nearEcho) {
        entranceTl.fromTo(
          nearEcho,
          { opacity: 0, x: -42, y: -8, scale: 1.01 },
          { opacity: 0.34, x: -28, y: -4, scale: 0.99, duration: 0.55 },
          0.34
        );
      }
      if (fragEcho) {
        entranceTl.fromTo(
          fragEcho,
          { opacity: 0, x: 24 },
          { opacity: 0.38, x: 14, duration: 0.42 },
          0.42
        );
      }
      if (refractionRef.current) {
        entranceTl.fromTo(
          refractionRef.current,
          { opacity: 0, x: -16 },
          { opacity: 0.72, x: 0, duration: 0.32 },
          0.44
        );
      }

      // Stage 3 — Molecular Reconstruction (0.70–1.65s): primary form locks in
      if (primaryFigure) {
        entranceTl.fromTo(
          primaryFigure,
          { opacity: 0.14, scale: 1.015 },
          { opacity: 1, scale: 1, duration: 0.85, ease: "power2.out" },
          0.66
        );
      }
      if (farEcho) {
        entranceTl.to(
          farEcho,
          { opacity: 0.1, x: 34, y: 6, duration: 0.72, ease: "power2.out" },
          0.88
        );
      }
      if (nearEcho) {
        entranceTl.to(
          nearEcho,
          { opacity: 0.18, x: -20, y: -3, duration: 0.72, ease: "power2.out" },
          0.92
        );
      }
      if (fragEcho) {
        entranceTl.to(
          fragEcho,
          { opacity: 0.14, x: 8, duration: 0.65, ease: "power2.out" },
          0.98
        );
      }
      if (refractionRef.current) {
        entranceTl.to(refractionRef.current, { opacity: 0, duration: 0.48 }, 1.12);
      }

      // Stage 4 — Identity Stabilized: brief phase-shift cue on heading
      if (typeHeading) {
        typeHeading.dataset.phaseShift = "active";
        entranceTl.call(
          () => {
            if (!disposed && typeHeading) {
              delete typeHeading.dataset.phaseShift;
            }
          },
          [],
          1.92
        );
      }

      // Stage 5 — Unstable Equilibrium (2.20–2.80s)
      if (haloRef.current) {
        entranceTl.to(haloRef.current, { opacity: 0.4, scale: 1, duration: 0.7 }, 1.85);
      }

      // Slow ambient fog drift & sparse molecular particles
      const ambientTweens = [];
      if (fogRef.current) {
        ambientTweens.push(
          gsap.to(fogRef.current, {
            x: 18,
            opacity: 0.56,
            duration: 9.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          })
        );
      }

      speckEls.forEach((el, idx) => {
        if (!el) return;
        const p = PARTICLES[idx];
        if (!p) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.08, x: 0, y: 0 },
            {
              opacity: p.cyan ? 0.52 : 0.36,
              x: p.dx,
              y: p.dy,
              duration: p.dur,
              delay: idx * 0.28,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            }
          )
        );
      });

      // Coordinated irregular Quantum Instability scheduler (6–12s interval, 0.45–0.75s pulse)
      const scheduleInstability = () => {
        if (disposed) return;
        const wait = 6 + Math.random() * 6;
        instabilityCall = gsap.delayedCall(wait, () => {
          if (disposed || document.hidden) {
            scheduleInstability();
            return;
          }

          activeEventTl?.kill();
          activeEventTl = gsap.timeline({
            onComplete: () => {
              if (typeHeading) delete typeHeading.dataset.phaseShift;
              scheduleInstability();
            },
          });

          if (typeHeading) {
            activeEventTl.call(() => {
              if (!disposed) typeHeading.dataset.phaseShift = "active";
            }, [], 0);
          }

          if (nearEcho) {
            activeEventTl
              .to(nearEcho, { opacity: 0.34, x: -30, duration: 0.14, ease: "power2.out" }, 0)
              .to(nearEcho, { opacity: 0.18, x: -20, duration: 0.42, ease: "power2.inOut" }, 0.16);
          }
          if (farEcho) {
            activeEventTl
              .to(farEcho, { opacity: 0.22, x: 48, duration: 0.16, ease: "power2.out" }, 0.04)
              .to(farEcho, { opacity: 0.1, x: 34, duration: 0.46, ease: "power2.inOut" }, 0.22);
          }
          if (fragEcho) {
            activeEventTl
              .to(fragEcho, { opacity: 0.36, x: 20, duration: 0.12, ease: "power2.out" }, 0.02)
              .to(fragEcho, { opacity: 0.14, x: 8, duration: 0.38, ease: "power2.inOut" }, 0.18);
          }
          if (refractionRef.current) {
            activeEventTl
              .fromTo(
                refractionRef.current,
                { opacity: 0, x: -10 },
                { opacity: 0.62, x: 8, duration: 0.14, ease: "power2.out" },
                0
              )
              .to(refractionRef.current, { opacity: 0, duration: 0.32, ease: "power2.in" }, 0.16);
          }
          if (haloRef.current) {
            activeEventTl
              .to(haloRef.current, { opacity: 0.64, duration: 0.16 }, 0)
              .to(haloRef.current, { opacity: 0.4, duration: 0.46 }, 0.18);
          }
        });
      };

      scheduleInstability();

      // Pause/resume ambient motion when tab visibility changes
      const onVisibilityChange = () => {
        if (document.hidden) {
          ambientTweens.forEach((tw) => tw.pause());
          activeEventTl?.pause();
        } else {
          ambientTweens.forEach((tw) => tw.resume());
          activeEventTl?.resume();
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        disposed = true;
        document.removeEventListener("visibilitychange", onVisibilityChange);
        instabilityCall?.kill();
        activeEventTl?.kill();
        entranceTl.kill();
        ambientTweens.forEach((tw) => tw.kill());
        if (typeHeading) delete typeHeading.dataset.phaseShift;
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className={styles.root}>
      <div className={styles.quantumGrade} />
      <div className={styles.labShadowVeil} />
      <div ref={haloRef} className={styles.opticalHalo} />
      <div ref={refractionRef} className={styles.refractionSlices}>
        <span data-band="1" className={styles.refractionBand} />
        <span data-band="2" className={styles.refractionBand} />
        <span data-band="3" className={styles.refractionBand} />
      </div>
      <div ref={fogRef} className={styles.groundFog} />
      <div className={styles.particles}>
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            ref={(el) => {
              speckRefs.current[idx] = el;
            }}
            className={[
              styles.speck,
              p.cyan ? styles.speckCyan : "",
              idx >= 6 ? styles.speckMobileHide : "",
              idx >= 10 ? styles.speckTabletHide : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.s}px`,
              height: `${p.s}px`,
            }}
          />
        ))}
      </div>
      <div className={styles.contactShadow} />
    </div>
  );
}
