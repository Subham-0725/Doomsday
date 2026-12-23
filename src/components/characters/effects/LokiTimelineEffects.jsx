import styles from "./LokiTimelineEffects.module.css";

export default function LokiTimelineEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="11"
      className={styles.wrapper}
    >
      {/* Subtle cosmic cyan, deep jade & restrained golden nebula depth */}
      <div className={styles.nebula} />

      <svg
        viewBox="0 0 960 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Soft restrained glow for primary luminous timelines */}
          <filter id="loki-thread-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Temporal green → mint → cosmic cyan strand gradients */}
          <linearGradient id="loki-strand-emerald" x1="80" y1="620" x2="880" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#064E3B" stopOpacity="0" />
            <stop offset="28%" stopColor="#39FF88" stopOpacity="0.62" />
            <stop offset="56%" stopColor="#A7F3D0" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#22B8CF" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#22B8CF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="loki-strand-cyan" x1="120" y1="120" x2="890" y2="660" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22B8CF" stopOpacity="0" />
            <stop offset="32%" stopColor="#22B8CF" stopOpacity="0.68" />
            <stop offset="64%" stopColor="#A7F3D0" stopOpacity="0.72" />
            <stop offset="92%" stopColor="#064E3B" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#030A08" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="loki-strand-gold" x1="210" y1="480" x2="820" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C6AC7C" stopOpacity="0" />
            <stop offset="38%" stopColor="#C6AC7C" stopOpacity="0.65" />
            <stop offset="66%" stopColor="#A7F3D0" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#C6AC7C" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Deep jade & cyan organic branching Yggdrasil connective strands */}
        <g opacity="0.58">
          <path
            d="M40 520 C190 480, 340 420, 565 256 C690 165, 810 130, 920 112"
            stroke="#064E3B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M110 660 C270 540, 410 385, 565 256 C700 220, 815 268, 920 340"
            stroke="#064E3B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M65 180 C240 240, 380 285, 565 256 C675 185, 760 88, 865 36"
            stroke="url(#loki-strand-cyan)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M150 610 C310 580, 455 480, 595 360 C725 248, 830 205, 940 224"
            stroke="url(#loki-strand-cyan)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M200 100 C330 210, 430 290, 565 256 C660 330, 740 450, 820 620"
            stroke="url(#loki-strand-cyan)"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>

        {/* Layer 2: Primary luminous Threads of Eternity converging around upper right */}
        <g filter="url(#loki-thread-glow)" opacity="0.88">
          <path
            d="M68 468 C230 432, 370 368, 565 256 C690 184, 795 162, 912 178"
            stroke="url(#loki-strand-emerald)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M96 346 C260 356, 405 332, 565 256 C680 202, 770 112, 895 72"
            stroke="url(#loki-strand-emerald)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M152 574 C315 478, 438 380, 565 256 C696 254, 796 318, 908 426"
            stroke="url(#loki-strand-cyan)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M124 238 C280 288, 412 302, 565 256 C705 212, 818 232, 926 286"
            stroke="url(#loki-strand-gold)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          {/* Secondary silk-like fine filaments for living-timeline depth */}
          <path
            d="M210 512 C340 436, 460 344, 565 256 C660 176, 755 152, 858 148"
            stroke="#A7F3D0"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M245 148 C365 232, 468 274, 565 256 C685 288, 772 372, 872 518"
            stroke="#39FF88"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.62"
          />
          <path
            d="M320 648 C430 518, 490 398, 565 256 C622 146, 686 84, 760 44"
            stroke="#A7F3D0"
            strokeWidth="0.85"
            strokeLinecap="round"
            opacity="0.54"
          />
        </g>

        {/* Layer 3: Subtle slow-travelling CSS pulse highlights on 3 selected strands */}
        <g opacity="0.9">
          <path
            d="M68 468 C230 432, 370 368, 565 256 C690 184, 795 162, 912 178"
            stroke="#A7F3D0"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={`${styles.pulseStrand} ${styles.pulseOne}`}
          />
          <path
            d="M152 574 C315 478, 438 380, 565 256 C696 254, 796 318, 908 426"
            stroke="#22B8CF"
            strokeWidth="2"
            strokeLinecap="round"
            className={`${styles.pulseStrand} ${styles.pulseTwo}`}
          />
          <path
            d="M124 238 C280 288, 412 302, 565 256 C705 212, 818 232, 926 286"
            stroke="#C6AC7C"
            strokeWidth="1.8"
            strokeLinecap="round"
            className={`${styles.pulseStrand} ${styles.pulseThree}`}
          />
        </g>

        {/* Sparse static temporal starlight & golden fragments */}
        <g fill="#A7F3D0" opacity="0.78">
          <circle cx="246" cy="402" r="1.4" />
          <circle cx="384" cy="316" r="1.8" />
          <circle cx="486" cy="288" r="1.3" />
          <circle cx="654" cy="198" r="1.7" />
          <circle cx="742" cy="166" r="1.4" />
          <circle cx="812" cy="256" r="1.5" />
          <circle cx="696" cy="336" r="1.3" />
        </g>
        <g fill="#C6AC7C" opacity="0.68">
          <circle cx="312" cy="262" r="1.5" />
          <circle cx="458" cy="238" r="1.2" />
          <circle cx="614" cy="222" r="1.8" />
          <circle cx="774" cy="186" r="1.3" />
          <circle cx="728" cy="422" r="1.4" />
        </g>
        <g fill="#22B8CF" opacity="0.66">
          <circle cx="196" cy="524" r="1.5" />
          <circle cx="432" cy="442" r="1.4" />
          <circle cx="848" cy="312" r="1.6" />
        </g>
      </svg>

      {/* Minimal slow-drifting cosmic dust & golden motes */}
      <div className={styles.dust}>
        <span className={styles.mote} />
        <span className={styles.mote} />
        <span className={styles.mote} />
        <span className={styles.mote} />
        <span className={styles.mote} />
      </div>
    </div>
  );
}
