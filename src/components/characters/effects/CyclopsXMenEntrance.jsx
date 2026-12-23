"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./CyclopsXMenEntrance.module.css";

const SESSION_KEY = "cyclops-xmen-entrance-seen";
const AUDIO_SRC = "/audio/cyclops/To%20me%20my%20xmen.mp3";
const VIDEO_SRC = "/videos/characters/cyclops/unleashed.mp4";
const TARGET_FREQ = 98.0;
const LOCK_DURATION_MS = 600;
const HOLD_DURATION_S = 1.55;
const RING_CIRCUMFERENCE = 2 * Math.PI * 56;

// Configurable spoken-word sync markers relative to verified audio duration (2.287s).
const DIALOGUE_MARKERS = {
  toStart: 0.04,
  myStart: 1.0,
  fallbackDuration: 2.35,
};

let inMemorySeen = false;

export function hasSeenCyclopsEntrance() {
  if (inMemorySeen) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return inMemorySeen;
  }
}

export function markCyclopsEntranceSeen() {
  inMemorySeen = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Fallback remains active via inMemorySeen.
  }
}

function calcSignalStrength(freq) {
  return Math.max(0, Math.min(100, Math.round(100 - Math.abs(freq - TARGET_FREQ) * 6.8)));
}

function buildWaveformPath(strength, phase) {
  const pts = [];
  const norm = strength / 100;
  for (let i = 0; i <= 48; i += 1) {
    const x = (i / 48) * 600;
    const chaos = (1 - norm) * Math.sin(i * 1.9 + phase * 5.2) * 14;
    const carrier = Math.sin(i * 0.45 + phase * 2.4) * (4 + norm * 14);
    const y = 22 + carrier + chaos;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export default function CyclopsXMenEntrance({ onComplete, onSkip }) {
  // Coordinated state machine: tuning | locked | assembly | dialogue | video | aftermath
  const [phase, setPhase] = useState("tuning");
  const [freq, setFreq] = useState(84.2);
  const [isMuted, setIsMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);

  const overlayRef = useRef(null);
  const ringRef = useRef(null);
  const chargePctRef = useRef(null);
  const wavePathRef = useRef(null);
  const lineOneRef = useRef(null);
  const lineTwoRef = useRef(null);
  const fractureRef = useRef(null);
  const audioRef = useRef(null);
  const videoRef = useRef(null);

  const chargeProxyRef = useRef({ value: 0 });
  const chargeTweenRef = useRef(null);
  const lockTimerRef = useRef(null);
  const phaseTimerRef = useRef(null);
  const strengthRef = useRef(0);
  const holdingRef = useRef(false);
  const keyHoldingRef = useRef(false);
  const firedFlagsRef = useRef({ to: false, xmen: false });
  const isMutedRef = useRef(false);
  const mountedRef = useRef(true);

  const signalStrength = useMemo(() => calcSignalStrength(freq), [freq]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    strengthRef.current = signalStrength;
    if (overlayRef.current) {
      const val = phase === "tuning" ? signalStrength / 100 : 1;
      overlayRef.current.style.setProperty("--sig", val.toFixed(3));
    }
  }, [signalStrength, phase]);

  // Pre-create single lazy audio instance only while entrance is active.
  useEffect(() => {
    const audio = new window.Audio(AUDIO_SRC);
    audio.preload = "auto";
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const finishSequence = useCallback(
    (skipped = false) => {
      if (chargeTweenRef.current) chargeTweenRef.current.kill();
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
      if (phaseTimerRef.current) window.clearTimeout(phaseTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
      markCyclopsEntranceSeen();
      if (skipped) onSkip?.();
      else onComplete?.();
    },
    [onComplete, onSkip]
  );

  // Escape always safely exits the entire sequence (including during video playback).
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        finishSequence(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishSequence]);

  // Lightweight procedural waveform loop during tuning.
  useEffect(() => {
    if (phase !== "tuning" && phase !== "locked") return;
    let raf = 0;
    let t = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      t += reduced ? 0.01 : 0.04;
      if (wavePathRef.current) {
        wavePathRef.current.setAttribute(
          "d",
          buildWaveformPath(phase === "locked" ? 100 : strengthRef.current, t)
        );
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [phase]);

  // Automatic signal lock once frequency stays >= 88% for 600ms.
  useEffect(() => {
    if (phase !== "tuning") return;
    if (signalStrength >= 88) {
      if (!lockTimerRef.current) {
        lockTimerRef.current = window.setTimeout(() => {
          lockTimerRef.current = null;
          if (!mountedRef.current) return;
          setFreq(TARGET_FREQ);
          setPhase("locked");
          phaseTimerRef.current = window.setTimeout(() => {
            if (mountedRef.current) setPhase("assembly");
          }, 850);
        }, LOCK_DURATION_MS);
      }
    } else if (lockTimerRef.current) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, [phase, signalStrength]);

  const updateChargeVisuals = useCallback((pct) => {
    const clamped = Math.max(0, Math.min(100, pct));
    if (overlayRef.current) {
      overlayRef.current.style.setProperty("--charge", (clamped / 100).toFixed(3));
    }
    if (ringRef.current) {
      const offset = RING_CIRCUMFERENCE * (1 - clamped / 100);
      ringRef.current.style.strokeDashoffset = offset.toFixed(1);
    }
    if (chargePctRef.current) {
      chargePctRef.current.textContent = `${Math.round(clamped)}%`;
    }
  }, []);

  const revealPhraseOne = useCallback(() => {
    if (firedFlagsRef.current.to) return;
    firedFlagsRef.current.to = true;
    if (lineOneRef.current) {
      gsap.fromTo(
        lineOneRef.current,
        { opacity: 0, y: 18, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }
      );
    }
  }, []);

  const revealPhraseTwo = useCallback(() => {
    if (firedFlagsRef.current.xmen) return;
    firedFlagsRef.current.xmen = true;
    if (lineTwoRef.current) {
      gsap.fromTo(
        lineTwoRef.current,
        { opacity: 0, y: 22, scale: 1.06 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "power3.out" }
      );
    }
    if (fractureRef.current) {
      gsap.fromTo(
        fractureRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.46, ease: "power3.out" }
      );
    }
  }, []);

  const startAftermathAndExit = useCallback(() => {
    if (!mountedRef.current) return;
    setPhase("aftermath");
    phaseTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) finishSequence(false);
    }, 850);
  }, [finishSequence]);

  // Immediately play optimized unleashed.mp4 after dialogue ends (no audio overlap!).
  const startUnleashedVideo = useCallback(() => {
    if (!mountedRef.current) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const vid = videoRef.current;
    if (!vid) {
      startAftermathAndExit();
      return;
    }

    setPhase("video");
    vid.currentTime = 0;
    vid.muted = isMutedRef.current;

    const p = vid.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        // Fallback cleanly to muted playback if browser blocks unmuted autoplay.
        vid.muted = true;
        setIsMuted(true);
        vid.play().catch(() => {
          startAftermathAndExit();
        });
      });
    }
  }, [startAftermathAndExit]);

  const beginDialogueClimax = useCallback(() => {
    firedFlagsRef.current = { to: false, xmen: false };
    setPhase("dialogue");
    setAudioBlocked(false);

    const audio = audioRef.current;
    let raf = 0;

    const transitionToVideo = () => {
      phaseTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) startUnleashedVideo();
      }, 420);
    };

    if (!audio) {
      revealPhraseOne();
      phaseTimerRef.current = window.setTimeout(revealPhraseTwo, DIALOGUE_MARKERS.myStart * 1000);
      window.setTimeout(transitionToVideo, DIALOGUE_MARKERS.fallbackDuration * 1000);
      return;
    }

    audio.muted = isMutedRef.current;
    audio.currentTime = 0;

    const syncLoop = () => {
      if (!mountedRef.current) return;
      const t = audio.currentTime;
      if (t >= DIALOGUE_MARKERS.toStart) revealPhraseOne();
      if (t >= DIALOGUE_MARKERS.myStart) revealPhraseTwo();
      if (!audio.paused && !audio.ended) raf = window.requestAnimationFrame(syncLoop);
    };

    const onEnded = () => {
      revealPhraseOne();
      revealPhraseTwo();
      window.cancelAnimationFrame(raf);
      transitionToVideo();
    };

    audio.addEventListener("ended", onEnded, { once: true });

    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        raf = window.requestAnimationFrame(syncLoop);
      }).catch(() => {
        setAudioBlocked(true);
        revealPhraseOne();
        window.setTimeout(revealPhraseTwo, 1000);
        window.setTimeout(transitionToVideo, DIALOGUE_MARKERS.fallbackDuration * 1000);
      });
    } else {
      raf = window.requestAnimationFrame(syncLoop);
    }
  }, [revealPhraseOne, revealPhraseTwo, startUnleashedVideo]);

  const startHold = useCallback(() => {
    if (phase !== "assembly" || holdingRef.current) return;
    holdingRef.current = true;
    const audio = audioRef.current;
    if (audio && audio.paused) audio.load();
    if (chargeTweenRef.current) chargeTweenRef.current.kill();
    chargeTweenRef.current = gsap.to(chargeProxyRef.current, {
      value: 100,
      duration: HOLD_DURATION_S,
      ease: "none",
      onUpdate: () => updateChargeVisuals(chargeProxyRef.current.value),
      onComplete: () => {
        holdingRef.current = false;
        keyHoldingRef.current = false;
        updateChargeVisuals(100);
        chargeTweenRef.current = null;
        beginDialogueClimax();
      },
    });
  }, [beginDialogueClimax, phase, updateChargeVisuals]);

  const releaseHold = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    keyHoldingRef.current = false;
    if (chargeTweenRef.current) {
      chargeTweenRef.current.kill();
      chargeTweenRef.current = null;
    }
    chargeTweenRef.current = gsap.to(chargeProxyRef.current, {
      value: 0,
      duration: 0.45,
      ease: "power2.out",
      onUpdate: () => updateChargeVisuals(chargeProxyRef.current.value),
    });
  }, [updateChargeVisuals]);

  useEffect(() => {
    mountedRef.current = true;
    const vid = videoRef.current;
    return () => {
      mountedRef.current = false;
      if (chargeTweenRef.current) chargeTweenRef.current.kill();
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
      if (phaseTimerRef.current) window.clearTimeout(phaseTimerRef.current);
      if (vid) {
        vid.pause();
        vid.currentTime = 0;
      }
    };
  }, []);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="X-Men Emergency Transmission"
      className={styles.overlay}
      style={phase === "aftermath" ? { opacity: 0, transition: "opacity 0.85s ease" } : undefined}
    >
      <div className={styles.bgBattlefield} aria-hidden="true" />
      <div className={styles.portraitBackdrop} aria-hidden="true">
        <div className={styles.portraitStage}>
          <Image
            src="/images/characters/cyclops/visor-closeup.webp"
            alt=""
            fill
            sizes="(max-width: 639px) 92vw, 620px"
            className={styles.portraitImg}
            priority
          />
        </div>
      </div>
      <div className={styles.vignette} aria-hidden="true" />
      <div className={styles.scanlines} aria-hidden="true" />

      {/* Integrated UNLEASHED video element (prepared lazily only during this entrance) */}
      <div className={`${styles.videoStage} ${phase === "video" ? styles.videoStageActive : ""}`}>
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          preload="auto"
          playsInline
          muted={isMuted}
          onEnded={startAftermathAndExit}
          onError={startAftermathAndExit}
          className={styles.unleashedVideo}
        />
      </div>

      {/* Persistent minimal header bar (always above video for Mute & Skip) */}
      <div className={styles.topBar} style={{ zIndex: 12 }}>
        <div className={styles.metaCluster}>
          <span className={styles.priorityTag}>
            <span className={styles.statusDot} aria-hidden="true" />
            Priority Transmission
          </span>
          <span>Channel 07-X</span>
          <span>
            {phase === "tuning"
              ? "Connection Unstable"
              : phase === "locked"
                ? "Cyclops Identified"
                : phase === "video"
                  ? "Optic Discharge"
                  : "Connection Established"}
          </span>
        </div>
        <div className={styles.topActions}>
          <button type="button" onClick={toggleMute} className={styles.topBtn}>
            {isMuted ? "Unmute" : "Mute"}
          </button>
          <button type="button" onClick={() => finishSequence(true)} className={styles.topBtn}>
            Skip
          </button>
        </div>
      </div>

      {/* Stage 1: Interactive Frequency Tuner */}
      {(phase === "tuning" || phase === "locked") && (
        <div className={styles.tunerDock}>
          <h2 className={styles.tunerHeading}>
            {phase === "locked" ? "Connection Established" : "Tune Emergency Frequency"}
          </h2>
          <p className={styles.tunerSub}>
            {phase === "locked"
              ? "Mutant signature locked — Cyclops identified"
              : "Align the dial to establish communication"}
          </p>

          <svg viewBox="0 0 600 44" fill="none" className={styles.waveformSvg} aria-hidden="true">
            <path ref={wavePathRef} stroke="#FF4545" strokeWidth="2" opacity="0.88" />
          </svg>

          <div className={styles.dialWrap}>
            <div className={styles.tickRow} aria-hidden="true">
              {Array.from({ length: 25 }).map((_, i) => (
                <span
                  key={i}
                  className={`${styles.tick} ${i % 5 === 0 ? styles.tickMajor : ""} ${
                    i === 18 ? styles.tickTarget : ""
                  }`}
                />
              ))}
            </div>
            <input
              type="range"
              min="80"
              max="105"
              step="0.2"
              value={freq}
              disabled={phase === "locked"}
              onChange={(e) => setFreq(Number(e.target.value))}
              aria-label="Tune emergency transmission frequency in megahertz"
              className={styles.rangeInput}
            />
          </div>

          <div className={styles.tunerStats}>
            <span className={styles.freqReadout}>{freq.toFixed(2)} MHz</span>
            <span className={styles.strengthReadout}>
              Signal {phase === "locked" ? "100" : signalStrength}%
            </span>
            {phase === "tuning" && (
              <button
                type="button"
                className={styles.autoLockLink}
                onClick={() => setFreq(TARGET_FREQ)}
              >
                Auto-lock
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stage 2: Last Transmission + Hold-to-Assemble Emblem */}
      {phase === "assembly" && (
        <div className={styles.assemblyDock}>
          <div className={styles.narrativeWrap}>
            <p className={styles.narrativeLine}>“The world needs us.”</p>
            <p className={styles.narrativeLine}>“It’s time to stand together.”</p>
          </div>

          <button
            type="button"
            aria-label="Press and hold X-Men emblem to activate assembly signal"
            className={styles.emblemButton}
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === "mouse") return;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              startHold();
            }}
            onPointerUp={releaseHold}
            onPointerCancel={releaseHold}
            onLostPointerCapture={releaseHold}
            onKeyDown={(e) => {
              if (e.repeat) return;
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                keyHoldingRef.current = true;
                startHold();
              }
            }}
            onKeyUp={(e) => {
              if (!keyHoldingRef.current) return;
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                releaseHold();
              }
            }}
          >
            <svg viewBox="0 0 132 132" fill="none" className={styles.emblemSvg}>
              <circle cx="66" cy="66" r="56" fill="#160909" fillOpacity="0.82" stroke="#3F3F46" strokeWidth="4" />
              <circle
                ref={ringRef}
                cx="66"
                cy="66"
                r="56"
                stroke="#FF4545"
                strokeWidth="5"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE}
                transform="rotate(-90 66 66)"
              />
              <path d="M38 38 L94 94 M94 38 L38 94" stroke="#F2EEE4" strokeWidth="9" strokeLinecap="square" />
              <path d="M38 38 L94 94 M94 38 L38 94" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="square" />
            </svg>
          </button>

          <span className={styles.holdLabel}>Activate Assembly Signal</span>
          <span className={styles.holdSub}>
            Hold the X-Men emblem to assemble · <span ref={chargePctRef}>0%</span>
          </span>
        </div>
      )}

      {/* Stage 3: Audio-synchronized kinetic typography climax */}
      {phase === "dialogue" && (
        <div className={styles.climaxOverlay}>
          <svg viewBox="0 0 560 560" fill="none" className={styles.climaxEmblem} aria-hidden="true">
            <circle cx="280" cy="280" r="210" stroke="#DC2626" strokeWidth="18" />
            <path d="M140 140 L420 420 M420 140 L140 420" stroke="#F2EEE4" strokeWidth="28" strokeLinecap="square" />
          </svg>
          <span ref={lineOneRef} className={styles.climaxLineOne}>
            To Me,
          </span>
          <span ref={lineTwoRef} className={styles.climaxLineTwo}>
            My X-Men.
          </span>
          <div ref={fractureRef} className={styles.opticFracture} aria-hidden="true" />
          {audioBlocked && (
            <button
              type="button"
              className={styles.enableAudioBtn}
              onClick={() => {
                setAudioBlocked(false);
                audioRef.current?.play().catch(() => {});
              }}
            >
              Enable Audio
            </button>
          )}
        </div>
      )}
    </div>
  );
}
