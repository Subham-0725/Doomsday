"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import TVATimeDoor from "./TVATimeDoor";
import TVATerminal from "./TVATerminal";
import CinematicScrollIndicator from "../shared/CinematicScrollIndicator";
import styles from "./TVA.module.css";

const ARRIVAL_IMG = "/images/multiverse/tva/arrival.webp";
const ENV_IMG = "/images/multiverse/tva/environment.webp";

function detectWebGL() {
  if (typeof window === "undefined") return true;
  try {
    const c = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

// Self-contained TVA — The Architects of Time section appended after the Multiverse Nexus.
// Zero simulation state — hosts the Time Door arrival, Control Chamber, and non-interactive Temporal Archive.
export default function TVASection() {
  const sectionRef = useRef(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  // TVA_READY | ARRIVING | CHAMBER_IDLE | ARCHIVE_ACTIVE
  const [phase, setPhase] = useState("TVA_READY");

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      if (!detectWebGL()) setWebglOk(false);
    });
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    const syncViewport = () => setIsMobile(window.innerWidth < 768);
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      mq.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  // Lock background page scroll strictly while the full-screen Temporal Archive overlay is active.
  useEffect(() => {
    if (phase !== "ARCHIVE_ACTIVE") return;
    const prevOverflow = document.body.style.overflow;
    const lenis = typeof window !== "undefined" ? window.__lenis : null;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [phase]);

  // Restrained chamber typography reveal whenever CHAMBER_IDLE becomes active.
  useLayoutEffect(() => {
    if (phase !== "CHAMBER_IDLE" || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set("[data-tva-copy], [data-tva-rule]", { opacity: 1, y: 0, scaleX: 1 });
        return;
      }
      gsap.fromTo(
        "[data-tva-rule]",
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.55, ease: "power3.out", delay: 0.14 }
      );
      gsap.fromTo(
        "[data-tva-copy]",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out", delay: 0.08 }
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, [phase, reducedMotion]);

  const handleArrivalComplete = useCallback(() => {
    setPhase("CHAMBER_IDLE");
  }, []);

  return (
    <section
      id="tva"
      ref={sectionRef}
      aria-label="TVA — The Architects of Time"
      className={styles.section}
    >
      {/* Natural retro-futuristic TVA Control Chamber backdrop */}
      <div className={styles.chamberBg} aria-hidden="true">
        <Image
          src={ENV_IMG}
          alt="Time Variance Authority control chamber with Sacred Timeline monitor"
          fill
          sizes="100vw"
          className={styles.chamberImg}
        />
        <div className={styles.chamberScrim} />
        <div className={styles.amberMonitorGlow} />
      </div>

      {/* Entry trigger before Time Door activation */}
      {phase === "TVA_READY" && (
        <div className={styles.entryWrap}>
          <p className={styles.eyebrow}>TEMPORAL DIVISION / 001</p>
          <p className={styles.locationTag}>TIME VARIANCE AUTHORITY</p>
          <span className={styles.bronzeRule} aria-hidden="true" />
          <h2 className={`type-chapter-heading ${styles.title}`}>
            <span className={styles.titleTop}>THE ARCHITECTS</span>
            <span className={styles.titleMain}>OF TIME.</span>
          </h2>
          <p className={`type-narrative ${styles.subtitle}`}>
            Every moment creates a possibility. Every possibility creates a timeline.
          </p>
          <p className={`type-body ${styles.desc}`}>
            Beyond the boundaries of conventional time exists an authority dedicated to
            monitoring the countless possibilities of existence. Step through the Time Door
            to observe the Temporal Archive.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => setPhase("ARRIVING")}
              className={styles.amberBtn}
            >
              Activate Time Door
            </button>
            <button
              type="button"
              onClick={() => setPhase("CHAMBER_IDLE")}
              className={styles.ghostBtn}
            >
              Skip Arrival
            </button>
          </div>
        </div>
      )}

      {/* Chamber idle presentation */}
      {phase === "CHAMBER_IDLE" && (
        <div className={styles.chamberHud}>
          <div className={styles.chamberCopy}>
            <p className={styles.eyebrow} data-tva-copy>
              TEMPORAL DIVISION / 001
            </p>
            <p className={styles.locationTag} data-tva-copy>
              TIME VARIANCE AUTHORITY
            </p>
            <span className={styles.bronzeRule} data-tva-rule aria-hidden="true" />
            <h2 className={`type-chapter-heading ${styles.title}`} data-tva-copy>
              <span className={styles.titleTop}>THE ARCHITECTS</span>
              <span className={styles.titleMain}>OF TIME.</span>
            </h2>
            <p className={`type-narrative ${styles.subtitle}`} data-tva-copy>
              Every moment creates a possibility. Every possibility creates a timeline.
            </p>
            <p className={`type-body ${styles.desc}`} data-tva-copy>
              Beyond the boundaries of conventional time exists an authority dedicated to
              monitoring the countless possibilities of existence. Here, every divergence
              becomes a new timeline, and every decision carries consequences beyond a single reality.
            </p>
            <p className={styles.sysStatus} data-tva-copy>
              <span className={styles.sysDot} aria-hidden="true" />
              <span>SYSTEM STATUS: OPERATIONAL</span>
            </p>
            <div className={styles.actions} data-tva-copy>
              <button
                type="button"
                onClick={() => setPhase("ARCHIVE_ACTIVE")}
                className={styles.amberBtn}
              >
                Access Temporal Terminal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mount-on-demand GLSL Rectangular Time Door Arrival */}
      {phase === "ARRIVING" && (
        <TVATimeDoor
          arrivalImage={ARRIVAL_IMG}
          environmentImage={ENV_IMG}
          reducedMotion={reducedMotion}
          webglOk={webglOk}
          onComplete={handleArrivalComplete}
        />
      )}

      {/* Non-interactive Cinematic Three.js Temporal Archive */}
      {phase === "ARCHIVE_ACTIVE" && (
        <TVATerminal
          webglOk={webglOk}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onReturnToChamber={() => setPhase("CHAMBER_IDLE")}
        />
      )}

      {/* Continuation indicator shown only in normal scrollable TVA states (never over Time Door or Archive) */}
      {(phase === "TVA_READY" || phase === "CHAMBER_IDLE") && (
        <CinematicScrollIndicator
          eyebrow="BEYOND THE SACRED TIMELINE"
          destination="MULTIVERSAL PHENOMENA"
          instruction="SCROLL TO DISCOVER"
          accentColor="#FFCC76"
          glowColor="rgba(213, 140, 50, 0.38)"
          targetId="incursion"
          visible
          reducedMotion={reducedMotion}
          className={styles.tvaScrollIndicator}
        />
      )}
    </section>
  );
}
