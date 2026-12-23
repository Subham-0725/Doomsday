"use client";

import styles from "./Earth616Expedition.module.css";

// Programmatic holographic Avengers Monument with projection pedestal,
// vertical beam column, scanlines, and counter-rotating orbital rings.
export default function AvengersEmblem({ active = false }) {
  return (
    <div className={`${styles.monument} ${active ? styles.monumentActive : ""}`}>
      {/* Subtle vertical holographic projection cone */}
      <div className={styles.projectionBeam} aria-hidden="true" />

      <svg
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
        className={`${styles.emblemSvg} ${active ? styles.emblemActive : ""}`}
      >
        <defs>
          <linearGradient id="avg-gold-31" x1="20" y1="16" x2="180" y2="184" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2EEE4" />
            <stop offset="44%" stopColor="#E8C78D" />
            <stop offset="76%" stopColor="#C6AC7C" />
            <stop offset="100%" stopColor="#7C643C" />
          </linearGradient>
          <radialGradient id="avg-core-31" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8C78D" stopOpacity={active ? "0.3" : "0.16"} />
            <stop offset="56%" stopColor="#243C50" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#080D12" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="100" cy="100" r="90" fill="url(#avg-core-31)" />

        {/* Outer dashed orbital tracking ring */}
        <circle
          cx="100"
          cy="100"
          r="84"
          stroke="rgba(198,172,124,0.48)"
          strokeWidth="1"
          strokeDasharray="6 9"
          className={styles.emblemRingOuter}
        />

        {/* Secondary counter-rotating blue telemetry arc */}
        <circle
          cx="100"
          cy="100"
          r="75"
          stroke="rgba(108,166,248,0.34)"
          strokeWidth="0.9"
          strokeDasharray="48 16 14 22"
          className={styles.emblemRingInner}
        />

        {/* Primary structural beveled ring */}
        <circle
          cx="100"
          cy="100"
          r="66"
          stroke="url(#avg-gold-31)"
          strokeWidth={active ? "3.2" : "2.4"}
          strokeDasharray="330 48"
          strokeDashoffset="-20"
        />

        {/* Subtle extruded shadow behind A mark for depth */}
        <path
          d="M111 32 L52 166 H69 L85 130 H117 L112 115 H91 L109 70 L119 110 L137 110 L119 32 Z"
          fill="rgba(8,13,18,0.65)"
          transform="translate(2, 3)"
        />

        {/* Geometric Avengers "A" mark */}
        <path
          d="M109 28 L49 162 H66 L82 126 H115 L110 111 H89 L108 66 L118 106 L136 106 L118 28 Z"
          fill="url(#avg-gold-31)"
          fillOpacity={active ? "0.98" : "0.9"}
        />
        <path
          d="M116 118 L125 148 H141 L132 118 Z"
          fill="url(#avg-gold-31)"
          fillOpacity={active ? "0.98" : "0.88"}
        />
        {/* Crisp arrow crossbar */}
        <path
          d="M111 106 L142 112 L115 122 Z"
          fill="#F2EEE4"
          fillOpacity="0.94"
        />
      </svg>

      {/* Perspective-tilted circular holographic projection platform */}
      <div className={styles.pedestal} aria-hidden="true">
        <span className={styles.pedestalRing} />
        <span className={styles.pedestalInner} />
      </div>
    </div>
  );
}
