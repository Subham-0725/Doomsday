"use client";

import styles from "./CyclopsEffects.module.css";

export default function CyclopsEffects({ onReplayEntrance }) {
  return (
    <>
      {/* Monumental metallic X-Men emblem centered cleanly behind Cyclops */}
      <div aria-hidden="true" data-depth="4" className={styles.wrapper}>
        <div className={styles.emblemLayer}>
          <svg viewBox="0 0 560 560" fill="none" className={styles.emblemSvg}>
            <defs>
              <linearGradient id="cyc-metal-ring" x1="120" y1="80" x2="440" y2="480" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#64748B" />
                <stop offset="48%" stopColor="#27272A" />
                <stop offset="100%" stopColor="#090607" />
              </linearGradient>
              <radialGradient id="cyc-crimson-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#DC2626" stopOpacity="0.44" />
                <stop offset="68%" stopColor="#450A0A" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#090607" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className={styles.emblemCrimsonGlow}>
              <circle cx="280" cy="280" r="240" fill="url(#cyc-crimson-halo)" />
            </g>
            <circle cx="280" cy="280" r="184" fill="#12090A" fillOpacity="0.68" stroke="url(#cyc-metal-ring)" strokeWidth="22" />
            <circle cx="280" cy="280" r="168" stroke="#D4AF37" strokeWidth="1.2" opacity="0.34" />
            <path d="M168 168 L392 392 M392 168 L168 392" stroke="#3F3F46" strokeWidth="32" strokeLinecap="square" />
            <g className={styles.emblemCrimsonGlow}>
              <path d="M168 168 L392 392 M392 168 L168 392" stroke="#DC2626" strokeWidth="6" strokeLinecap="square" />
              <circle cx="280" cy="280" r="184" stroke="#FF4545" strokeWidth="2.4" opacity="0.7" />
            </g>
          </svg>
        </div>
      </div>

      {/* Single discreet control: Replay X-Men Entrance */}
      {onReplayEntrance && (
        <div className={styles.replayWrap}>
          <button
            type="button"
            onClick={onReplayEntrance}
            className={styles.replayBtn}
          >
            Replay X-Men Entrance
          </button>
        </div>
      )}
    </>
  );
}
