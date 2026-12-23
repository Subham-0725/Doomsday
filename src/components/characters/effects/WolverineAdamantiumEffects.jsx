import styles from "./WolverineAdamantiumEffects.module.css";

export default function WolverineAdamantiumEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="4"
      className={styles.wrapper}
    >
      {/* Gritty industrial charcoal & restrained ember atmosphere */}
      <div className={styles.atmosphere} />

      <svg
        viewBox="0 0 960 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Torn metallic edge displacement */}
          <filter id="wolv-metal-tear" x="-14%" y="-14%" width="128%" height="128%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.045 0.085"
              numOctaves="3"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="9"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Subtle metallic spark glow */}
          <filter id="wolv-spark-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Adamantium silver torn bevel gradient */}
          <linearGradient id="wolv-silver-edge" x1="220" y1="80" x2="720" y2="580" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.92" />
            <stop offset="38%" stopColor="#C0C5CE" stopOpacity="0.86" />
            <stop offset="72%" stopColor="#64748B" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#24272C" stopOpacity="0.2" />
          </linearGradient>

          {/* Deep dark gash interior */}
          <linearGradient id="wolv-gash-core" x1="240" y1="100" x2="680" y2="560" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#090A0C" stopOpacity="0.96" />
            <stop offset="56%" stopColor="#14161A" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#090A0C" stopOpacity="0.78" />
          </linearGradient>

          {/* Ember orange metal-grinding spark streak */}
          <linearGradient id="wolv-ember" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.98" />
            <stop offset="48%" stopColor="#EA580C" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Three parallel diagonal torn-metal claw marks (one-time Berserker Slash reveal) */}
        <g filter="url(#wolv-metal-tear)">
          {/* Slash 1 — left-most diagonal tear */}
          <g className={`${styles.slash} ${styles.slashOne}`}>
            <path
              d="M276 64 L322 80 L478 498 L452 558 L412 496 L270 112 Z"
              fill="url(#wolv-gash-core)"
              stroke="url(#wolv-silver-edge)"
              strokeWidth="4.2"
              strokeLinejoin="miter"
            />
            <path d="M294 84 L452 518" stroke="#E2E8F0" strokeWidth="1.4" opacity="0.75" />
            <path d="M316 96 L468 486" stroke="#EA580C" strokeWidth="1.1" opacity="0.46" />
          </g>

          {/* Slash 2 — center primary deep tear */}
          <g className={`${styles.slash} ${styles.slashTwo}`}>
            <path
              d="M418 46 L472 68 L630 536 L598 602 L554 532 L408 106 Z"
              fill="url(#wolv-gash-core)"
              stroke="url(#wolv-silver-edge)"
              strokeWidth="4.8"
              strokeLinejoin="miter"
            />
            <path d="M438 72 L598 556" stroke="#F8FAFC" strokeWidth="1.6" opacity="0.82" />
            <path d="M466 86 L618 522" stroke="#EA580C" strokeWidth="1.2" opacity="0.52" />
          </g>

          {/* Slash 3 — right-most diagonal tear */}
          <g className={`${styles.slash} ${styles.slashThree}`}>
            <path
              d="M566 86 L612 102 L746 474 L722 528 L686 472 L558 134 Z"
              fill="url(#wolv-gash-core)"
              stroke="url(#wolv-silver-edge)"
              strokeWidth="3.8"
              strokeLinejoin="miter"
            />
            <path d="M582 106 L722 496" stroke="#E2E8F0" strokeWidth="1.3" opacity="0.7" />
          </g>
        </g>

        {/* Fine battle scratches & fractured steel shards around torn edges */}
        <g stroke="#64748B" strokeWidth="1" opacity="0.45">
          <path d="M236 160 L312 198" />
          <path d="M634 218 L738 190" />
          <path d="M368 412 L442 444" />
          <path d="M668 430 L768 412" />
        </g>
        <g fill="#C0C5CE" opacity="0.62">
          <polygon points="348,224 366,216 360,236" />
          <polygon points="518,326 538,314 532,338" />
          <polygon points="642,272 658,266 654,284" />
          <polygon points="416,466 432,458 426,478" />
        </g>

        {/* Layer 2: Directional metal-grinding orange sparks */}
        <g filter="url(#wolv-spark-glow)" className={styles.sparkBurst}>
          <path d="M356 266 L414 232" stroke="url(#wolv-ember)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M396 376 L448 344" stroke="url(#wolv-ember)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M522 214 L594 176" stroke="url(#wolv-ember)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M568 416 L642 378" stroke="url(#wolv-ember)" strokeWidth="2" strokeLinecap="round" />
          <path d="M664 312 L732 282" stroke="url(#wolv-ember)" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="426" cy="224" r="2" fill="#FBBF24" />
          <circle cx="608" cy="168" r="2.2" fill="#FBBF24" />
          <circle cx="654" cy="370" r="1.8" fill="#EA580C" />
        </g>
      </svg>

      {/* Sparse slow-drifting industrial embers */}
      <div className={styles.embers}>
        <span className={styles.ember} />
        <span className={styles.ember} />
        <span className={styles.ember} />
        <span className={styles.ember} />
      </div>
    </div>
  );
}
