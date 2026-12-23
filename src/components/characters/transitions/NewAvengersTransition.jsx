"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./FactionTransition.module.css";

// 8 masked structural slices of the New Avengers emblem for mechanical assembly.
const EMBLEM_SLICES = [
  { clip: "polygon(0% 0%, 50% 0%, 50% 34%, 0% 34%)", fromX: -90, fromY: -70, delay: 0.0 },
  { clip: "polygon(50% 0%, 100% 0%, 100% 34%, 50% 34%)", fromX: 90, fromY: -70, delay: 0.03 },
  { clip: "polygon(0% 34%, 38% 34%, 38% 68%, 0% 68%)", fromX: -110, fromY: 0, delay: 0.05 },
  { clip: "polygon(38% 34%, 66% 34%, 66% 68%, 38% 68%)", fromX: 0, fromY: -50, delay: 0.08 },
  { clip: "polygon(66% 34%, 100% 34%, 100% 68%, 66% 68%)", fromX: 110, fromY: 0, delay: 0.06 },
  { clip: "polygon(0% 68%, 34% 68%, 34% 100%, 0% 100%)", fromX: -80, fromY: 80, delay: 0.09 },
  { clip: "polygon(34% 68%, 68% 68%, 68% 100%, 34% 100%)", fromX: 0, fromY: 96, delay: 0.11 },
  { clip: "polygon(68% 68%, 100% 68%, 100% 100%, 68% 100%)", fromX: 84, fromY: 80, delay: 0.1 },
];

// Deterministic bounded spark particles (24 desktop / 16 tablet / 10 mobile).
const SPARKS = [
  { x: 46, y: 42, dx: -110, dy: -64, s: 4 },
  { x: 54, y: 44, dx: 120, dy: -52, s: 3.5 },
  { x: 48, y: 52, dx: -135, dy: 48, s: 3 },
  { x: 52, y: 50, dx: 128, dy: 62, s: 4 },
  { x: 50, y: 38, dx: -32, dy: -118, s: 3 },
  { x: 51, y: 56, dx: 44, dy: 112, s: 3.5 },
  { x: 44, y: 48, dx: -148, dy: -12, s: 3 },
  { x: 56, y: 46, dx: 152, dy: 18, s: 3 },
  { x: 47, y: 40, dx: -82, dy: -96, s: 2.5 },
  { x: 53, y: 54, dx: 88, dy: 94, s: 2.5 },
  // 11–16 (tablet+)
  { x: 49, y: 45, dx: -68, dy: 82, s: 2.5 },
  { x: 51, y: 43, dx: 74, dy: -88, s: 3 },
  { x: 45, y: 51, dx: -108, dy: 24, s: 2.5 },
  { x: 55, y: 49, dx: 112, dy: -28, s: 2.5 },
  { x: 50, y: 47, dx: -16, dy: 122, s: 3 },
  { x: 50, y: 41, dx: 24, dy: -106, s: 2.5 },
  // 17–24 (desktop only)
  { x: 43, y: 46, dx: -162, dy: -38, s: 2.5 },
  { x: 57, y: 48, dx: 164, dy: 42, s: 2.5 },
  { x: 48, y: 39, dx: -56, dy: -124, s: 2 },
  { x: 52, y: 55, dx: 64, dy: 118, s: 2 },
  { x: 46, y: 54, dx: -94, dy: 76, s: 2.5 },
  { x: 54, y: 40, dx: 98, dy: -74, s: 2.5 },
  { x: 49, y: 49, dx: -128, dy: -46, s: 2 },
  { x: 51, y: 51, dx: 132, dy: 34, s: 2 },
];

export default function NewAvengersTransition({
  config,
  isPreview = false,
  onComplete,
  onSkip,
}) {
  const [phase, setPhase] = useState(isPreview ? "gate" : "playing");
  const rootRef = useRef(null);
  const audioRef = useRef(null);
  const tlRef = useRef(null);
  const startedRef = useRef(false);

  const sceneXMenRef = useRef(null);
  const sceneClassifiedRef = useRef(null);
  const scanLineRef = useRef(null);
  const stampRef = useRef(null);
  const sceneEmblemRef = useRef(null);
  const emblemFrameRef = useRef(null);
  const sliceRefs = useRef([]);
  const sceneTitleRef = useRef(null);
  const titleMainRef = useRef(null);
  const taglineRef = useRef(null);
  const crimsonGlowRef = useRef(null);
  const sweepBeamRef = useRef(null);
  const sparkRefs = useRef([]);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore audio reset errors cleanly.
    }
    audioRef.current = null;
  }, []);

  const cleanupPlayback = useCallback(() => {
    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }
    stopAudio();
    startedRef.current = false;
  }, [stopAudio]);

  const handleSkip = useCallback(() => {
    cleanupPlayback();
    if (isPreview) {
      onSkip?.();
    } else {
      onSkip?.();
    }
  }, [cleanupPlayback, isPreview, onSkip]);

  const startSequence = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    setPhase("playing");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sp = config.syncPoints;

    if (reduced) {
      const tl = gsap.timeline({
        onComplete: () => {
          tlRef.current = null;
          startedRef.current = false;
          if (isPreview) setPhase("gate");
          else onComplete?.();
        },
      });
      tlRef.current = tl;
      if (sceneTitleRef.current) {
        tl.fromTo(sceneTitleRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0);
        tl.to(sceneTitleRef.current, { opacity: 0, duration: 0.35 }, 1.2);
      }
      return;
    }

    // Prepare single non-looping audio instance at conservative volume.
    const audio = new Audio(config.audioSrc);
    audio.volume = config.audioVolume ?? 0.7;
    audio.loop = false;
    audio.preload = "auto";
    audioRef.current = audio;

    const slices = sliceRefs.current.slice();
    const sparks = sparkRefs.current.slice();

    const tl = gsap.timeline({
      onComplete: () => {
        tlRef.current = null;
        stopAudio();
        startedRef.current = false;
        if (isPreview) {
          setPhase("gate");
        } else {
          onComplete?.();
        }
      },
    });
    tlRef.current = tl;

    // Explicit sync labels aligned to 50ms RMS peaks of transition.mp3
    tl.addLabel("xmen-farewell", sp.xmenFarewell);
    tl.addLabel("classified", sp.classifiedStart);
    tl.addLabel("emblem-impact", sp.primaryEmblemImpact);
    tl.addLabel("emblem-locks", sp.lockSustainA);
    tl.addLabel("title-climax", sp.secondaryTitleImpact);
    tl.addLabel("tagline", sp.taglineReveal);
    tl.addLabel("handoff", sp.handoffStart);

    // ─── SCENE 01: X-Men Farewell (0.00–0.65s, crack swell @ 0.55s) ───
    if (sceneXMenRef.current) {
      tl.fromTo(
        sceneXMenRef.current,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.28, ease: "power2.out" },
        "xmen-farewell"
      );
      tl.to(
        sceneXMenRef.current,
        { scale: 1.04, duration: 0.14, ease: "power2.in" },
        sp.xmenCrackSwell - 0.08
      );
      tl.to(
        sceneXMenRef.current,
        { opacity: 0, scale: 0.9, duration: 0.14, ease: "power2.in" },
        sp.xmenCrackSwell
      );
    }

    // ─── SCENE 02: Classified Transmission (0.65–1.25s, stamp @ 1.20s) ───
    if (sceneClassifiedRef.current) {
      tl.fromTo(
        sceneClassifiedRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.18, ease: "power2.out" },
        "classified"
      );
      tl.to(
        sceneClassifiedRef.current,
        { opacity: 0, y: -10, duration: 0.16, ease: "power2.in" },
        sp.emblemStart - 0.04
      );
    }
    if (scanLineRef.current) {
      tl.fromTo(
        scanLineRef.current,
        { top: "0%", opacity: 0 },
        { opacity: 0.9, duration: 0.08 },
        "classified"
      );
      tl.to(scanLineRef.current, { top: "98%", duration: 0.48, ease: "none" }, "classified");
      tl.to(scanLineRef.current, { opacity: 0, duration: 0.1 }, sp.classifiedStart + 0.48);
    }
    if (stampRef.current) {
      tl.fromTo(
        stampRef.current,
        { opacity: 0, scale: 1.45, rotation: -12 },
        { opacity: 1, scale: 1, rotation: -4, duration: 0.11, ease: "power4.out" },
        sp.classifiedStamp - 0.16
      );
    }

    // ─── SCENE 03: Mechanical Emblem Reconstruction (peak @ 1.50s) ───
    if (sceneEmblemRef.current) {
      tl.set(sceneEmblemRef.current, { opacity: 1 }, sp.emblemStart);
      tl.to(
        sceneEmblemRef.current,
        { opacity: 0.16, scale: 0.88, y: -24, duration: 0.46, ease: "power2.inOut" },
        sp.titleClimaxPrep
      );
    }

    slices.forEach((el, idx) => {
      if (!el) return;
      const cfg = EMBLEM_SLICES[idx];
      if (!cfg) return;
      // Assemble principal structural pieces hard into the 1.50s primary impact peak
      tl.fromTo(
        el,
        { opacity: 0, x: cfg.fromX, y: cfg.fromY, scale: 1.08 },
        { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.24, ease: "power4.in" },
        sp.primaryEmblemImpact - 0.24 + cfg.delay * 0.6
      );
    });

    // Impact glow + sparks right at 1.50s (-11.14 dB peak)
    if (emblemFrameRef.current) {
      tl.fromTo(
        emblemFrameRef.current,
        { scale: 1.05 },
        { scale: 1.0, duration: 0.22, ease: "power3.out" },
        "emblem-impact"
      );
    }
    if (crimsonGlowRef.current) {
      tl.fromTo(
        crimsonGlowRef.current,
        { opacity: 0, scale: 0.84 },
        { opacity: 0.92, scale: 1.06, duration: 0.16, ease: "power2.out" },
        "emblem-impact"
      );
      tl.to(
        crimsonGlowRef.current,
        { opacity: 0.34, scale: 1.0, duration: 0.52, ease: "power2.out" },
        sp.primaryEmblemImpact + 0.16
      );
    }

    sparks.forEach((el, idx) => {
      if (!el) return;
      const s = SPARKS[idx];
      if (!s) return;
      tl.fromTo(
        el,
        { opacity: 0, x: 0, y: 0, scale: 1 },
        { opacity: 0.92, x: s.dx * 0.55, y: s.dy * 0.55, duration: 0.14, ease: "power2.out" },
        "emblem-impact"
      );
      tl.to(
        el,
        { opacity: 0, x: s.dx, y: s.dy, scale: 0.3, duration: 0.44, ease: "power2.out" },
        sp.primaryEmblemImpact + 0.14
      );
    });

    // Secondary mechanical locking sheen pulses (1.95s, 2.20s, 2.55s sustain)
    if (sweepBeamRef.current) {
      [sp.lockSustainA, sp.lockSustainB, sp.lockSustainC].forEach((t, i) => {
        tl.fromTo(
          sweepBeamRef.current,
          { xPercent: -48, opacity: 0 },
          { xPercent: 48, opacity: i === 2 ? 0.52 : 0.34, duration: 0.22, ease: "power2.out" },
          t - 0.08
        );
        tl.to(sweepBeamRef.current, { opacity: 0, duration: 0.14 }, t + 0.12);
      });
    }

    // ─── SCENE 04: The New Avengers Reveal (climax @ 3.00–3.20s) ───
    if (sceneTitleRef.current) {
      tl.set(sceneTitleRef.current, { opacity: 1 }, sp.titleClimaxPrep);
    }
    if (titleMainRef.current) {
      tl.fromTo(
        titleMainRef.current,
        { opacity: 0, scale: 1.12, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: "power4.out" },
        "title-climax"
      );
    }
    if (crimsonGlowRef.current) {
      tl.to(
        crimsonGlowRef.current,
        { opacity: 0.85, scale: 1.14, duration: 0.24, ease: "power2.out" },
        "title-climax"
      );
      tl.to(
        crimsonGlowRef.current,
        { opacity: 0.16, scale: 1, duration: 1.1, ease: "power2.out" },
        sp.secondaryTitleImpact + 0.38
      );
    }
    if (taglineRef.current) {
      tl.fromTo(
        taglineRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.52, ease: "power2.out" },
        "tagline"
      );
    }

    // ─── SCENE 05: Atmospheric Handoff Decay (4.50–6.00s) ───
    if (sceneTitleRef.current) {
      tl.to(
        sceneTitleRef.current,
        { opacity: 0, y: -12, duration: 1.25, ease: "power2.inOut" },
        "handoff"
      );
    }
    if (sceneEmblemRef.current) {
      tl.to(sceneEmblemRef.current, { opacity: 0, duration: 0.9, ease: "power2.in" }, "handoff");
    }

    // Attempt playback; if blocked by autoplay policy, continue silently without blocking.
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Silent fallback — GSAP timeline continues unaffected.
      });
    }
  }, [config, isPreview, onComplete, stopAudio]);

  // Auto-start in non-preview production navigation (when Winter Soldier is added).
  useEffect(() => {
    if (!isPreview) {
      const rafId = window.requestAnimationFrame(startSequence);
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [isPreview, startSequence]);

  // Pause/resume gently on browser tab visibility changes; stop on Escape.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleSkip();
      }
    };
    const onVisibility = () => {
      const paused = document.hidden;
      if (tlRef.current) tlRef.current.paused(paused);
      if (audioRef.current) {
        if (paused) audioRef.current.pause();
        else if (phase === "playing") audioRef.current.play().catch(() => {});
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [handleSkip, phase]);

  // Unmount cleanup
  useEffect(() => {
    return () => cleanupPlayback();
  }, [cleanupPlayback]);

  return (
    <div
      ref={rootRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Operation New Dawn faction transition"
    >
      <div className={styles.backdrop} aria-hidden="true" />
      <div ref={crimsonGlowRef} className={styles.crimsonGlow} aria-hidden="true" />
      <div ref={sweepBeamRef} className={styles.sweepBeam} aria-hidden="true" />

      <div className={styles.particles} aria-hidden="true">
        {SPARKS.map((s, idx) => {
          const vis =
            idx >= 16
              ? styles.sparkTabletHide
              : idx >= 10
                ? styles.sparkMobileHide
                : "";
          return (
            <span
              key={`na-spark-${idx}`}
              ref={(el) => {
                sparkRefs.current[idx] = el;
              }}
              className={`${styles.spark} ${vis}`}
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.s}px`,
                height: `${s.s}px`,
              }}
            />
          );
        })}
      </div>

      {isPreview && phase === "gate" && (
        <div className={styles.previewGate}>
          <p className={styles.previewEyebrow}>Development Preview · Phase 0</p>
          <h2 className={styles.previewTitle}>Operation New Dawn</h2>
          <p className={styles.previewNote}>
            Click below to launch the 6-second audio-synchronized X-Men → New Avengers transition
            with sound. Preview playback never touches production session flags.
          </p>
          <div className={styles.previewActions}>
            <button type="button" className={styles.playBtn} onClick={startSequence}>
              Play Operation New Dawn
            </button>
            <button type="button" className={styles.skipBtn} style={{ position: "static" }} onClick={handleSkip}>
              Exit Preview
            </button>
          </div>
        </div>
      )}

      {/* Scene 01 — X-Men Farewell */}
      <div ref={sceneXMenRef} className={styles.sceneXMen} aria-hidden="true">
        <div className={styles.xmenEmblemWrap}>
          <Image
            src={config.assets.outgoingEmblem}
            alt=""
            fill
            sizes="310px"
            className={styles.xmenEmblemImg}
          />
        </div>
        <p className={styles.xmenLabel}>X-Men Archive Closed</p>
      </div>

      {/* Scene 02 — Classified Transmission */}
      <div ref={sceneClassifiedRef} className={styles.sceneClassified} aria-hidden="true">
        <div className={styles.dossier}>
          <div ref={scanLineRef} className={styles.scanLine} />
          <div className={styles.dossierMeta}>
            <span>Secure Transmission</span>
            <span>File: NA-001</span>
          </div>
          <p className={styles.dossierArchive}>Previous Archive: X-Men</p>
          <div className={styles.redactedRow}>
            <span className={styles.redactedBar} />
            <span className={styles.redactedBar} style={{ flex: 0.6 }} />
          </div>
          <span ref={stampRef} className={styles.classifiedStamp}>
            Classified
          </span>
          <p className={styles.protocolLine}>Initiating New Avengers Protocol...</p>
        </div>
      </div>

      {/* Scene 03 — Mechanical Emblem Reconstruction */}
      <div ref={sceneEmblemRef} className={styles.sceneEmblem} aria-hidden="true">
        <div ref={emblemFrameRef} className={styles.emblemFrame}>
          {EMBLEM_SLICES.map((slice, idx) => (
            <div
              key={`na-slice-${idx}`}
              ref={(el) => {
                sliceRefs.current[idx] = el;
              }}
              className={styles.emblemSlice}
              style={{ clipPath: slice.clip }}
            >
              <Image
                src={config.assets.incomingEmblem}
                alt=""
                fill
                sizes="340px"
                className={styles.emblemImg}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Scene 04 — The New Avengers Reveal */}
      <div ref={sceneTitleRef} className={styles.sceneTitle}>
        <p className={styles.titleEyebrow}>The New</p>
        <h2 ref={titleMainRef} className={styles.titleMain}>
          Avengers
        </h2>
        <p ref={taglineRef} className={styles.tagline}>
          Not Heroes. Not Villains.
          <strong>Something In Between.</strong>
        </p>
      </div>

      {phase === "playing" && (
        <button type="button" className={styles.skipBtn} onClick={handleSkip}>
          Skip Transition
        </button>
      )}
    </div>
  );
}
