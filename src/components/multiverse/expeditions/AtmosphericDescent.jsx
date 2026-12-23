"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./Expedition.module.css";

// Transparent overlay synced with NexusCameraController's live 3D orbital dive / ascent.
// Earth stays visibly rendered directly beneath atmospheric glow & depth-separated cloud decks.
export default function AtmosphericDescent({
  direction = "descent",
  arrivalImage,
  environmentImage,
  reducedMotion = false,
  onComplete,
}) {
  const rootRef = useRef(null);
  const atmoRef = useRef(null);
  const plasmaRef = useRef(null);
  const cloudFarRef = useRef(null);
  const cloudMidRef = useRef(null);
  const cloudForeRef = useRef(null);
  const arrivalRef = useRef(null);
  const envRef = useRef(null);
  const veilRef = useRef(null);

  useLayoutEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => onComplete?.(),
    });

    if (reducedMotion) {
      tl.fromTo(veilRef.current, { opacity: 0 }, { opacity: 0.9, duration: 0.25 })
        .to(veilRef.current, { opacity: 0, duration: 0.25 });
      return () => tl.kill();
    }

    if (direction === "descent") {
      // Scene 01–02 (0–2.0s): Live 3D Earth dive stays visible beneath rising atmosphere & plasma
      tl.fromTo(
        atmoRef.current,
        { opacity: 0 },
        { opacity: 0.82, duration: 1.0, ease: "power2.in" },
        0.2
      )
        .fromTo(
          plasmaRef.current,
          { opacity: 0, scale: 1.16 },
          { opacity: 0.82, scale: 1, duration: 0.72, ease: "power2.out" },
          0.8
        )
        .to(plasmaRef.current, { opacity: 0, duration: 0.6 }, 1.6)
        // Scene 03 (1.8–3.2s): 3 depth-separated cool daylight cloud decks conceal the handoff
        .fromTo(
          cloudFarRef.current,
          { opacity: 0, scale: 0.94, y: 20 },
          { opacity: 0.98, scale: 1.04, y: 0, duration: 0.72, ease: "power2.inOut" },
          1.72
        )
        .fromTo(
          cloudMidRef.current,
          { opacity: 0, scale: 0.9, x: -24, y: 36 },
          { opacity: 1, scale: 1.1, x: 0, y: -6, duration: 0.76, ease: "power2.inOut" },
          1.84
        )
        .fromTo(
          cloudForeRef.current,
          { opacity: 0, scale: 0.86, x: 26, y: 48 },
          { opacity: 1, scale: 1.18, x: -12, y: -18, duration: 0.72, ease: "power2.inOut" },
          1.96
        )
        .to(atmoRef.current, { opacity: 0, duration: 0.4 }, 2.35)
        // Scene 04 (2.7–4.3s): Aerial arrival.webp emerges as cloud layers part outward
        .fromTo(
          arrivalRef.current,
          { opacity: 0, scale: 1.12 },
          { opacity: 1, scale: 1.02, duration: 0.9, ease: "power2.out" },
          2.68
        )
        .to(cloudFarRef.current, { opacity: 0, scale: 1.24, duration: 0.95 }, 2.8)
        .to(cloudMidRef.current, { opacity: 0, scale: 1.32, y: -42, duration: 0.88 }, 2.75)
        .to(cloudForeRef.current, { opacity: 0, scale: 1.42, y: -76, duration: 0.82 }, 2.72)
        .to(arrivalRef.current, { scale: 1.0, duration: 1.15, ease: "sine.out" }, 3.3)
        // Scene 05 (4.2–5.0s): Smooth misty veil handoff into environment.webp
        .fromTo(
          veilRef.current,
          { opacity: 0 },
          { opacity: 0.68, duration: 0.28, ease: "power2.in" },
          4.18
        )
        .fromTo(
          envRef.current,
          { opacity: 0, scale: 1.04 },
          { opacity: 1, scale: 1.0, duration: 0.54, ease: "power2.out" },
          4.36
        )
        .to(arrivalRef.current, { opacity: 0, duration: 0.34 }, 4.46)
        .to(veilRef.current, { opacity: 0, duration: 0.44, ease: "power2.out" }, 4.56);
    } else {
      // Return to Orbit (3.0s) — seamlessly parts back onto the live 3D Earth-616 globe
      tl.fromTo(
        envRef.current,
        { opacity: 1, scale: 1.0 },
        { opacity: 0.42, scale: 1.06, duration: 0.72, ease: "power2.in" },
        0
      )
        .fromTo(
          cloudFarRef.current,
          { opacity: 0, scale: 1.24, y: -24 },
          { opacity: 0.96, scale: 1.0, y: 0, duration: 0.78, ease: "power2.inOut" },
          0.32
        )
        .fromTo(
          cloudMidRef.current,
          { opacity: 0, scale: 1.28, y: -32 },
          { opacity: 1, scale: 1.02, y: 0, duration: 0.82, ease: "power2.inOut" },
          0.42
        )
        .fromTo(
          cloudForeRef.current,
          { opacity: 0, scale: 1.32, y: -40 },
          { opacity: 1, scale: 0.98, y: 22, duration: 0.78, ease: "power2.inOut" },
          0.5
        )
        .to(envRef.current, { opacity: 0, duration: 0.25 }, 0.95)
        .fromTo(
          atmoRef.current,
          { opacity: 0 },
          { opacity: 0.72, duration: 0.55, ease: "power2.out" },
          1.35
        )
        .to(cloudFarRef.current, { opacity: 0, scale: 0.9, duration: 1.0, ease: "power2.out" }, 1.65)
        .to(cloudMidRef.current, { opacity: 0, scale: 0.86, duration: 0.95, ease: "power2.out" }, 1.6)
        .to(cloudForeRef.current, { opacity: 0, scale: 0.84, duration: 0.9, ease: "power2.out" }, 1.55)
        .to(atmoRef.current, { opacity: 0, duration: 0.65, ease: "power2.out" }, 2.25);
    }

    return () => tl.kill();
  }, [direction, reducedMotion, onComplete]);

  return (
    <div ref={rootRef} className={styles.overlay} aria-live="polite">
      <div ref={arrivalRef} className={styles.arrivalLayer}>
        <Image
          src={arrivalImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.arrivalImg}
        />
      </div>

      <div ref={envRef} className={styles.envPreviewLayer}>
        <Image
          src={environmentImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.arrivalImg}
        />
      </div>

      <div ref={atmoRef} className={styles.atmoGlow} aria-hidden="true" />
      <div ref={plasmaRef} className={styles.plasmaLayer} aria-hidden="true" />
      <div ref={cloudFarRef} className={styles.cloudFar} aria-hidden="true" />
      <div ref={cloudMidRef} className={styles.cloudMid} aria-hidden="true" />
      <div ref={cloudForeRef} className={styles.cloudFore} aria-hidden="true" />
      <div ref={veilRef} className={styles.veil} aria-hidden="true" />

      <button
        type="button"
        onClick={onComplete}
        className={`type-label ${styles.skipBtn}`}
      >
        {direction === "descent" ? "Skip Descent" : "Skip Ascent"}
      </button>
    </div>
  );
}
