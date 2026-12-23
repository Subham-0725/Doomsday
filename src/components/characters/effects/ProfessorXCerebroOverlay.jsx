"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { characters } from "../../../data/characters";
import styles from "./ProfessorXCerebroOverlay.module.css";

// Curated Cerebro consciousness signatures (reusing verified character data).
const CEREBRO_SIGNATURES = [
  {
    id: "cyclops",
    xPct: 24,
    yPct: 44,
    color: "#DC2626",
    tag: "Mutant Signature",
    themeTitle: "The Mind of a Leader",
    insight:
      "Discipline. Responsibility. An unwavering commitment to those who stand beside him.",
  },
  {
    id: "magneto",
    xPct: 76,
    yPct: 42,
    color: "#A855F7",
    tag: "Mutant Signature",
    themeTitle: "The Weight of Conviction",
    insight:
      "A lifetime shaped by loss, conviction and the determination to protect mutantkind.",
  },
  {
    id: "wolverine",
    xPct: 36,
    yPct: 72,
    color: "#E89B50",
    tag: "Mutant Signature",
    themeTitle: "A Mind That Endures",
    insight:
      "Fragmented memories, relentless survival and a past that refuses to disappear.",
  },
  {
    id: "deadpool",
    xPct: 64,
    yPct: 72,
    color: "#F2EEE4",
    tag: "Anomalous Signature",
    themeTitle: "Unauthorized Frequency",
    insight: "Seriously, Charles? Ever heard of privacy?",
    secondaryNote: "My brain has terms and conditions.",
    isEasterEgg: true,
  },
];

export default function ProfessorXCerebroOverlay({ onClose }) {
  // States: entering | exploring | connected | exiting
  const [phase, setPhase] = useState("entering");
  const [selectedSigId, setSelectedSigId] = useState(null);

  const overlayRef = useRef(null);
  const returnBtnRef = useRef(null);
  const memoryRef = useRef(null);
  const timerRef = useRef(null);
  const mountedRef = useRef(true);

  const enrichedSignatures = useMemo(() => {
    return CEREBRO_SIGNATURES.map((sig) => {
      const char = characters.find((c) => c.id === sig.id);
      return char ? { ...sig, character: char } : null;
    }).filter(Boolean);
  }, []);

  const activeSig = useMemo(
    () => enrichedSignatures.find((s) => s.id === selectedSigId) || null,
    [enrichedSignatures, selectedSigId]
  );

  // Lock background scroll while Cerebro overlay is open.
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    returnBtnRef.current?.focus();

    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  // Brief narrative entry -> World of Minds exploration.
  useEffect(() => {
    mountedRef.current = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setPhase("exploring");
    }, reduced ? 280 : 950);

    return () => {
      mountedRef.current = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Animate Memory Resonance reveal when connected.
  useLayoutEffect(() => {
    if (phase !== "connected" || !memoryRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        memoryRef.current,
        { opacity: 0, y: 18, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: "power3.out" }
      );
    }, memoryRef);
    return () => ctx.revert();
  }, [phase, selectedSigId]);

  const handleExit = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase("exiting");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timerRef.current = window.setTimeout(() => {
      if (mountedRef.current) onClose?.();
    }, reduced ? 120 : 480);
  }, [onClose]);

  const handleDisconnect = useCallback(() => {
    setSelectedSigId(null);
    setPhase("exploring");
  }, []);

  // Escape: disconnect active mind first; second Escape exits Cerebro.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (phase === "connected") handleDisconnect();
        else handleExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDisconnect, handleExit, phase]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Cerebro Psychic Dimension"
      className={styles.overlay}
      style={phase === "exiting" ? { opacity: 0, transition: "opacity 0.48s ease" } : undefined}
    >
      <div
        className={`${styles.dimensionBg} ${phase === "entering" ? styles.dimensionBgEntering : ""}`}
        aria-hidden="true"
      />
      <div className={styles.vignette} aria-hidden="true" />

      <div className={styles.topBar}>
        <span className={styles.brandMeta}>Cerebro · Psychic Dimension</span>
        <button
          ref={returnBtnRef}
          type="button"
          onClick={handleExit}
          className={styles.returnBtn}
        >
          Return to Reality
        </button>
      </div>

      {/* Stage 1: Entering caption */}
      {phase === "entering" && (
        <div className={styles.statusCenter}>
          <p className={styles.statusText}>Establishing Psychic Connection</p>
        </div>
      )}

      {/* Stage 3: Exiting caption */}
      {phase === "exiting" && (
        <div className={styles.statusCenter}>
          <p className={styles.statusText}>Psychic Connection Released</p>
        </div>
      )}

      {/* Stage 2: World of Minds */}
      {(phase === "exploring" || phase === "connected") && (
        <>
          <div className={`${styles.exploreHeader} ${phase === "connected" ? styles.exploreHeaderDim : ""}`}>
            <h2 className={styles.exploreTitle}>Beyond Consciousness</h2>
            <p className={styles.exploreSub}>Reach out. Find a mind. Establish a connection.</p>
          </div>

          {/* Curved neural pathways linking the 4 curated signatures to central hub (50, 48) */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className={styles.networkSvg} aria-hidden="true">
            {enrichedSignatures.map((sig) => {
              const isSelected = selectedSigId === sig.id;
              return (
                <path
                  key={sig.id}
                  d={`M 50 48 Q ${(50 + sig.xPct) / 2} ${Math.min(48, sig.yPct) - 10} ${sig.xPct} ${sig.yPct}`}
                  stroke={sig.color}
                  strokeWidth={isSelected ? "0.45" : "0.18"}
                  opacity={phase === "connected" ? (isSelected ? 0.92 : 0.1) : 0.42}
                />
              );
            })}
          </svg>

          {/* Accessible selectable consciousness signatures */}
          <div className={`${styles.signatureLayer} ${phase === "connected" ? styles.signatureLayerDim : ""}`}>
            {enrichedSignatures.map((sig) => (
              <button
                key={sig.id}
                type="button"
                className={styles.sigBtn}
                style={{ left: `${sig.xPct}%`, top: `${sig.yPct}%`, "--sig-color": sig.color }}
                aria-label={`Connect to ${sig.character.name} (${sig.tag})`}
                onClick={() => {
                  setSelectedSigId(sig.id);
                  setPhase("connected");
                }}
              >
                <span className={styles.sigOrb}>
                  <Image
                    src={sig.character.images.profile}
                    alt=""
                    fill
                    sizes="68px"
                    className={styles.sigPortraitPreview}
                  />
                </span>
                <span className={styles.sigLabel}>{sig.character.name}</span>
                <span className={styles.sigTag}>{sig.tag}</span>
              </button>
            ))}
          </div>

          {/* Memory Resonance identity reveal */}
          {phase === "connected" && activeSig && (
            <div className={styles.memoryPanel} style={{ "--mem-color": activeSig.color }}>
              <div ref={memoryRef} className={styles.memoryCard}>
                <div className={styles.memoryPortrait}>
                  <Image
                    src={activeSig.character.images.profile}
                    alt={activeSig.character.name}
                    fill
                    sizes="(max-width: 639px) 148px, 240px"
                    className={styles.memoryImg}
                  />
                </div>
                <div className={styles.memoryBody}>
                  <span className={styles.memoryEyebrow}>{activeSig.tag}</span>
                  <h3 className={styles.memoryName}>{activeSig.character.realName}</h3>
                  <p className={styles.memorySubtitle}>{activeSig.themeTitle}</p>
                  <p className={styles.memoryInsight}>{activeSig.insight}</p>
                  {activeSig.secondaryNote && (
                    <p className={styles.deadpoolNote}>{activeSig.secondaryNote}</p>
                  )}
                  <span className={styles.memoryMeta}>
                    Primary Ability · {activeSig.character.abilities[0]}
                  </span>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className={styles.disconnectBtn}
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
