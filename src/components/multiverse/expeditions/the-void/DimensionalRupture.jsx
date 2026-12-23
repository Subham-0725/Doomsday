"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./DimensionalRupture.module.css";

const STAGE_CAPTIONS = {
  instability: "TEMPORAL INSTABILITY",
  fracture: "THE FRACTURE OF REALITY",
  crossing: "CROSSING THE THRESHOLD",
  discovery: "WASTELAND DISCOVERY",
  descent: "DESCENT INTO OBLIVION",
  departure: "EXITING THE VOID",
};

// Coordinated GSAP master timeline driving the single-canvas GLSL SDF VoidRupture3D
// plus seamless aerial wasteland discovery and atmospheric occlusion into environment.webp.
export default function DimensionalRupture({
  direction = "arrival", // "arrival" | "departure"
  arrivalImage,
  environmentImage,
  ruptureRef,
  reducedMotion = false,
  onComplete,
}) {
  const rootRef = useRef(null);
  const completedRef = useRef(false);
  const tlRef = useRef(null);
  const [caption, setCaption] = useState(
    direction === "arrival" ? STAGE_CAPTIONS.instability : STAGE_CAPTIONS.departure
  );

  const resetRuptureUniforms = () => {
    if (!ruptureRef?.current) return;
    ruptureRef.current.openAmount = 0;
    ruptureRef.current.edgeIntensity = 1;
    ruptureRef.current.coreOpacity = 1;
    ruptureRef.current.opacity = 0;
    ruptureRef.current.particleIntensity = 0;
  };

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    tlRef.current?.kill();
    resetRuptureUniforms();
    onComplete?.();
  };

  useEffect(() => {
    completedRef.current = false;
    const el = rootRef.current;
    if (!el) return;

    if (reducedMotion) {
      const id = window.setTimeout(finish, 420);
      return () => {
        window.clearTimeout(id);
        resetRuptureUniforms();
      };
    }

    const r = ruptureRef?.current || {
      openAmount: 0,
      edgeIntensity: 1,
      coreOpacity: 1,
      opacity: 0,
      particleIntensity: 0,
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tlRef.current = tl;

      if (direction === "arrival") {
        // Initialize shader uniforms cleanly
        r.openAmount = 0.0;
        r.edgeIntensity = 0.85;
        r.coreOpacity = 1.0;
        r.opacity = 0.0;
        r.particleIntensity = 0.0;

        tl.addLabel("temporal-instability", 0)
          // Stage 01 (0.0–0.6s): narrow unstable tear appears
          .to(
            r,
            {
              opacity: 0.92,
              openAmount: 0.06,
              edgeIntensity: 1.05,
              particleIntensity: 0.38,
              duration: 0.6,
              ease: "power2.inOut",
            },
            "temporal-instability"
          )

          .addLabel("reality-fracture", 0.6)
          .call(() => setCaption(STAGE_CAPTIONS.fracture), null, "reality-fracture")
          // Stage 02 (0.6–1.8s): asymmetric volumetric opening expands organically
          .to(
            r,
            {
              opacity: 1.0,
              openAmount: 0.42,
              edgeIntensity: 1.25,
              particleIntensity: 0.92,
              duration: 1.2,
              ease: "power3.inOut",
            },
            "reality-fracture"
          )

          .addLabel("threshold-crossing", 1.8)
          .call(() => setCaption(STAGE_CAPTIONS.crossing), null, "threshold-crossing")
          // Stage 03 (1.8–2.7s): rupture engulfs viewport inside deep void darkness
          .to(
            r,
            {
              openAmount: 1.0,
              edgeIntensity: 1.45,
              particleIntensity: 1.0,
              duration: 0.9,
              ease: "power2.in",
            },
            "threshold-crossing"
          )
          .fromTo(
            "[data-vr-void-cover]",
            { opacity: 0 },
            { opacity: 1, duration: 0.55, ease: "power2.in" },
            2.15
          )

          .addLabel("wasteland-discovery", 2.7)
          .call(() => setCaption(STAGE_CAPTIONS.discovery), null, "wasteland-discovery")
          // Stage 04 (2.7–4.7s): reveal aerial arrival.webp with slow cinematic forward push
          .to(r, { opacity: 0, particleIntensity: 0, duration: 0.45 }, "wasteland-discovery")
          .fromTo(
            "[data-vr-arrival]",
            { opacity: 0, scale: 1.02 },
            { opacity: 1, scale: 1.09, duration: 2.35, ease: "sine.inOut" },
            "wasteland-discovery"
          )
          .to(
            "[data-vr-void-cover]",
            { opacity: 0, duration: 0.7, ease: "power2.out" },
            2.82
          )

          .addLabel("descent-into-oblivion", 4.7)
          .call(() => setCaption(STAGE_CAPTIONS.descent), null, "descent-into-oblivion")
          // Stage 05 (4.7–6.1s): soft irregular atmospheric haze occlusion into environment.webp
          .fromTo(
            "[data-vr-haze]",
            { opacity: 0, xPercent: -8 },
            { opacity: 0.88, xPercent: 2, duration: 0.65, ease: "power2.inOut" },
            "descent-into-oblivion"
          )
          .fromTo(
            "[data-vr-env]",
            { opacity: 0, scale: 1.04 },
            { opacity: 1, scale: 1.0, duration: 0.95, ease: "power2.out" },
            5.05
          )
          .to(
            "[data-vr-haze]",
            { opacity: 0, xPercent: 10, duration: 0.78, ease: "power2.out" },
            5.35
          );
      } else {
        // Departure: reverse fracture pulls the wasteland back into the Void
        r.openAmount = 0.95;
        r.edgeIntensity = 1.1;
        r.coreOpacity = 1.0;
        r.opacity = 0.0;
        r.particleIntensity = 0.0;

        tl.fromTo(
          "[data-vr-haze]",
          { opacity: 0 },
          { opacity: 0.72, duration: 0.55, ease: "power2.inOut" },
          0
        )
          .fromTo(
            "[data-vr-env]",
            { opacity: 1, scale: 1.0 },
            { opacity: 0, scale: 1.04, duration: 0.75, ease: "power2.in" },
            0.25
          )
          .to(
            r,
            { opacity: 1, openAmount: 0.45, particleIntensity: 0.8, duration: 0.7, ease: "power2.inOut" },
            0.45
          )
          .to("[data-vr-haze]", { opacity: 0, duration: 0.5 }, 0.8)
          .to(
            r,
            { openAmount: 0.0, opacity: 0, particleIntensity: 0, duration: 0.95, ease: "power3.in" },
            1.25
          );
      }
    }, el);

    return () => {
      tlRef.current?.kill();
      resetRuptureUniforms();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direction, reducedMotion]);

  return (
    <div
      ref={rootRef}
      className={styles.overlay}
      aria-live="polite"
      aria-label={
        direction === "arrival"
          ? "Entering The Void through dimensional rupture"
          : "Returning to the Void overview"
      }
    >
      {/* Subtle near-black internal depth handoff */}
      <div className={styles.voidCover} data-vr-void-cover aria-hidden="true" />

      {/* Aerial wasteland image */}
      {direction === "arrival" && (
        <div className={styles.mediaLayer} data-vr-arrival>
          <Image
            src={arrivalImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.mediaImg}
          />
        </div>
      )}

      {/* Ground-level Alioth wasteland image */}
      <div
        className={styles.mediaLayer}
        data-vr-env
        style={{ opacity: direction === "arrival" ? 0 : 1 }}
      >
        <Image
          src={environmentImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.mediaImgGround}
        />
      </div>

      {/* Organic atmospheric haze occlusion layer (never a straight wipe) */}
      <div className={styles.hazeMask} data-vr-haze aria-hidden="true" />

      <div className={styles.captionBar}>
        <span className={styles.caption}>{caption}</span>
        <button type="button" onClick={finish} className={`type-label ${styles.skipBtn}`}>
          Skip
        </button>
      </div>
    </div>
  );
}
