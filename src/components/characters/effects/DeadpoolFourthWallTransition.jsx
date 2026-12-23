"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./DeadpoolFourthWallTransition.module.css";

export const DEADPOOL_INTRO_STORAGE_KEY = "deadpool-fourth-wall-intro-seen";

let memoryIntroSeen = false;

export function hasSeenDeadpoolIntro() {
  if (memoryIntroSeen) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DEADPOOL_INTRO_STORAGE_KEY) === "true";
  } catch {
    return memoryIntroSeen;
  }
}

export function markDeadpoolIntroSeen() {
  memoryIntroSeen = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(DEADPOOL_INTRO_STORAGE_KEY, "true");
  } catch {
    // Safe in-memory fallback when sessionStorage is blocked
  }
}

export default function DeadpoolFourthWallTransition({
  precedingCount,
  onComplete,
  onSkip,
  onPrepareAssets,
}) {
  const [phase, setPhase] = useState("interrupting");
  const overlayRef = useRef(null);
  const slashLayerRef = useRef(null);
  const panelOneRef = useRef(null);
  const panelTwoRef = useRef(null);
  const emblemRef = useRef(null);
  const primaryBtnOneRef = useRef(null);
  const primaryBtnTwoRef = useRef(null);
  const finishedRef = useRef(false);

  // Preload Deadpool's render + alley background immediately on mount.
  useEffect(() => {
    onPrepareAssets?.();
  }, [onPrepareAssets]);

  // Lock background scroll while hijack overlay is active.
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  const finishSequence = useCallback(
    (skipped = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      markDeadpoolIntroSeen();
      if (skipped) {
        onSkip?.();
      } else {
        onComplete?.();
      }
    },
    [onComplete, onSkip]
  );

  // Escape key immediately skips the intro from any phase.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finishSequence(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishSequence]);

  // Phase One — The Interruption (automatic katana slash + crimson intrusion).
  useLayoutEffect(() => {
    if (phase !== "interrupting") return;
    const root = overlayRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      const id = window.requestAnimationFrame(() => setPhase("first-commentary"));
      return () => window.cancelAnimationFrame(id);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (!finishedRef.current) setPhase("first-commentary");
        },
      });

      tl.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: "power2.out" },
        0
      )
        .fromTo(
          "[data-slash-a]",
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.22, ease: "power4.out" },
          0.14
        )
        .fromTo(
          "[data-slash-b]",
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.22, ease: "power4.out" },
          0.26
        )
        .fromTo(
          "[data-glitch-band]",
          { opacity: 0, xPercent: -8 },
          { opacity: 0.85, xPercent: 4, duration: 0.14, ease: "power2.inOut" },
          0.22
        )
        .to("[data-glitch-band]", { opacity: 0, duration: 0.24 }, 0.44)
        .to(slashLayerRef.current, { opacity: 0.35, duration: 0.28 }, 0.56);
    }, root);

    return () => ctx.revert();
  }, [phase]);

  // Phase Two entrance — HOLD UP!
  useLayoutEffect(() => {
    if (phase !== "first-commentary") return;
    primaryBtnOneRef.current?.focus();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || !panelOneRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelOneRef.current,
        { opacity: 0, scale: 0.92, y: 20, rotate: -5 },
        { opacity: 1, scale: 1, y: 0, rotate: -2.2, duration: 0.36, ease: "back.out(1.4)" }
      );
    }, panelOneRef);

    return () => ctx.revert();
  }, [phase]);

  // Phase Three entrance — Emblem & second commentary panel
  useLayoutEffect(() => {
    if (phase !== "identity-reveal") return;
    primaryBtnTwoRef.current?.focus();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || !overlayRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      if (emblemRef.current) {
        tl.fromTo(
          emblemRef.current,
          { opacity: 0, scale: 0.82, rotate: -8 },
          { opacity: 1, scale: 1, rotate: 0, duration: 0.42, ease: "power3.out" },
          0
        );
      }
      if (panelTwoRef.current) {
        tl.fromTo(
          panelTwoRef.current,
          { opacity: 0, y: 24, rotate: 4 },
          { opacity: 1, y: 0, rotate: 1.6, duration: 0.36, ease: "back.out(1.3)" },
          0.14
        );
      }
    }, overlayRef);

    return () => ctx.revert();
  }, [phase]);

  const handleWhatHappened = () => {
    if (phase !== "first-commentary") return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || !panelOneRef.current) {
      setPhase("identity-reveal");
      return;
    }
    gsap.to(panelOneRef.current, {
      opacity: 0,
      scale: 0.94,
      y: -18,
      rotate: 3,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        if (!finishedRef.current) setPhase("identity-reveal");
      },
    });
  };

  const handleRevealDeadpool = () => {
    if (phase !== "identity-reveal") return;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || !overlayRef.current) {
      finishSequence(false);
      return;
    }
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: "power2.inOut",
      onComplete: () => finishSequence(false),
    });
  };

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Fourth-wall character interruption"
      data-lenis-prevent
      className={styles.overlay}
    >
      {/* Subtle crimson intrusion wash + localized glitch bar */}
      <div className={styles.crimsonWash} aria-hidden="true" />
      <div data-glitch-band className={styles.glitchBand} aria-hidden="true" />
      <div className={styles.halftone} aria-hidden="true" />

      {/* Diagonal katana slash graphics */}
      <div ref={slashLayerRef} className={styles.slashLayer} aria-hidden="true">
        <div data-slash-a className={`${styles.katanaSlash} ${styles.slashA}`} />
        <div data-slash-b className={`${styles.katanaSlash} ${styles.slashB}`} />
      </div>

      {/* Discreet persistent skip control */}
      <button
        type="button"
        onClick={() => finishSequence(true)}
        className={styles.skipButton}
      >
        Skip intro
      </button>

      {/* Phase Two: HOLD UP! */}
      {phase === "first-commentary" && (
        <div ref={panelOneRef} className={styles.comicPanelOne}>
          <div className={styles.crossedHint} aria-hidden="true" />
          <p className={styles.eyebrowNote}>{"// unauthorized interruption"}</p>
          <h2 className={styles.holdUpHeading}>HOLD UP!</h2>
          <p className={styles.crimsonNote}>Who approved this transition?</p>
          <button
            ref={primaryBtnOneRef}
            type="button"
            onClick={handleWhatHappened}
            className={styles.actionButton}
          >
            What just happened?
          </button>
        </div>
      )}

      {/* Phase Three: Deadpool reveals his identity */}
      {phase === "identity-reveal" && (
        <div className={styles.identityStage}>
          <svg
            ref={emblemRef}
            viewBox="0 0 260 260"
            fill="none"
            aria-hidden="true"
            className={styles.emblemSvg}
          >
            <g transform="rotate(-40 130 130)">
              <rect x="125" y="10" width="10" height="240" rx="2" fill="#C0C5CE" opacity="0.72" />
              <rect x="115" y="200" width="30" height="5" rx="1" fill="#202024" stroke="#C0C5CE" strokeWidth="1" />
            </g>
            <g transform="rotate(40 130 130)">
              <rect x="125" y="10" width="10" height="240" rx="2" fill="#C0C5CE" opacity="0.72" />
              <rect x="115" y="200" width="30" height="5" rx="1" fill="#202024" stroke="#C0C5CE" strokeWidth="1" />
            </g>
            <circle cx="130" cy="130" r="82" fill="#0D0D0F" stroke="#DC2626" strokeWidth="14" />
            <rect x="123" y="48" width="14" height="164" fill="#DC2626" />
            <path d="M72 114 L108 130 L105 140 L68 126 Z" fill="#E5E7EB" />
            <path d="M188 114 L152 130 L155 140 L192 126 Z" fill="#E5E7EB" />
          </svg>

          <div ref={panelTwoRef} className={styles.comicPanelTwo}>
            <p className={styles.revealLead}>
              {precedingCount} characters before me?
            </p>
            <p className={styles.revealSub}>
              Seriously, who designed this website?
            </p>
            <button
              ref={primaryBtnTwoRef}
              type="button"
              onClick={handleRevealDeadpool}
              className={styles.revealButton}
            >
              Fine, show me Deadpool
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
