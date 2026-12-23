"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import AvengersLegacyArchive from "./AvengersLegacyArchive";
import styles from "./Earth616Expedition.module.css";

const MOTES = [
  { x: 12, y: 22, d: 0 },
  { x: 28, y: 42, d: 1.4 },
  { x: 46, y: 18, d: 2.2 },
  { x: 64, y: 36, d: 0.8 },
  { x: 78, y: 26, d: 3.1 },
  { x: 18, y: 68, d: 1.9 },
  { x: 38, y: 74, d: 2.7 },
  { x: 58, y: 62, d: 0.4 },
  { x: 84, y: 58, d: 2.4 },
  { x: 90, y: 32, d: 1.1 },
];

export default function Earth616Expedition({
  config,
  reducedMotion = false,
  onReturnToOrbit,
}) {
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -14;
      const ny = (e.clientY / window.innerHeight - 0.5) * -9;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  return (
    <div
      className={styles.stage}
      role="region"
      aria-label="Earth-616 — Legacy of the Avengers"
    >
      {/* Full-viewport headquarters foundation with subtle pointer parallax */}
      <div
        className={styles.envWrap}
        style={{
          transform: reducedMotion
            ? "none"
            : `translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0) scale(1.03)`,
        }}
      >
        <Image
          src={config.environmentImage}
          alt="Avengers headquarters overlooking the river"
          fill
          priority
          sizes="100vw"
          className={styles.envImg}
        />
      </div>

      {/* Golden-hour atmospheric haze & left-side readability scrim */}
      <div className={styles.atmosphere} aria-hidden="true" />

      {/* Sparse golden dust motes */}
      {!reducedMotion && (
        <div className={styles.motes} aria-hidden="true">
          {MOTES.map((m, i) => (
            <span
              key={i}
              className={styles.mote}
              style={{
                left: `${m.x}%`,
                top: `${m.y}%`,
                animationDelay: `${m.d}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Main editorial layout */}
      <div className={styles.content}>
        <div
          className={styles.copyCol}
          style={{
            opacity: dossierOpen ? 0.16 : 1,
            transition: "opacity 320ms ease",
          }}
        >
          <p className={`type-label ${styles.expeditionMeta}`}>
            {config.designation}
          </p>
          <p className={`type-label ${styles.realityMeta}`}>
            {config.realityLabel}
          </p>
          <h2 className={`type-royal-title ${styles.heading}`}>
            <span>{config.titleTop}</span>
            <span className={styles.headingGold}>{config.titleMain}</span>
          </h2>
          <p className={`type-narrative ${styles.subtitle}`}>
            {config.subtitle}
          </p>
          <p className={`type-body ${styles.narrative}`}>{config.narrative}</p>

          <button
            type="button"
            onClick={() => {
              setArchiveOpen(false);
              onReturnToOrbit?.();
            }}
            className={`type-label ${styles.returnOrbitBtn}`}
          >
            Return to Orbit
          </button>
        </div>

        <AvengersLegacyArchive
          characterIds={config.archiveCharacterIds}
          isOpen={archiveOpen}
          onToggle={setArchiveOpen}
          onPreviewChange={setDossierOpen}
        />
      </div>
    </div>
  );
}
