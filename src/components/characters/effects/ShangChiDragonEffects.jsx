import styles from "./ShangChiDragonEffects.module.css";

export default function ShangChiDragonEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="11"
      className={styles.wrapper}
    >
      {/* Restrained ancient-gold & dragon-crimson atmospheric depth behind Shang-Chi */}
      <div className={styles.atmosphere} />

      <svg
        viewBox="0 0 960 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Calligraphic dry-brush ink filter */}
          <filter id="shang-ink-brush" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.026 0.068"
              numOctaves="3"
              seed="31"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="10"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Soft golden halo for the flowing energy ribbons */}
          <filter id="shang-gold-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Primary serpentine gold calligraphic gradient */}
          <linearGradient id="shang-dragon-gold" x1="150" y1="600" x2="800" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFB52E" stopOpacity="0.05" />
            <stop offset="28%" stopColor="#FFB52E" stopOpacity="0.82" />
            <stop offset="56%" stopColor="#FFE2A3" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#C6AC7C" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#FFB52E" stopOpacity="0.06" />
          </linearGradient>

          {/* Secondary deep dragon-crimson brush wash */}
          <linearGradient id="shang-dragon-crimson" x1="180" y1="160" x2="780" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7F151B" stopOpacity="0.08" />
            <stop offset="34%" stopColor="#B91C24" stopOpacity="0.78" />
            <stop offset="68%" stopColor="#7F151B" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#100B09" stopOpacity="0.1" />
          </linearGradient>

          {/* Tapered flowing amber trail */}
          <linearGradient id="shang-energy-ribbon" x1="120" y1="420" x2="860" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE2A3" stopOpacity="0" />
            <stop offset="24%" stopColor="#FFB52E" stopOpacity="0.88" />
            <stop offset="52%" stopColor="#FFE2A3" stopOpacity="1" />
            <stop offset="78%" stopColor="#FFB52E" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#B91C24" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Abstract flowing dragon-body calligraphic brush strokes */}
        <g filter="url(#shang-ink-brush)" opacity="0.9">
          {/* Deep crimson serpentine counter-arc behind upper torso */}
          <path
            d="M170 250 C250 140, 415 110, 520 198 C610 274, 585 375, 700 412 C765 432, 815 415, 855 365 C828 450, 750 486, 668 456 C552 414, 540 310, 466 250 C376 178, 260 212, 184 294 Z"
            fill="url(#shang-dragon-crimson)"
          />

          {/* Primary sweeping golden dragon coil framing head and shoulders */}
          <path
            d="M136 530 C215 462, 240 360, 326 286 C410 214, 540 202, 622 146 C684 104, 728 96, 774 114 C724 148, 690 190, 628 228 C536 284, 416 284, 344 352 C272 420, 238 504, 152 562 Z"
            fill="url(#shang-dragon-gold)"
          />

          {/* Sweeping crest / whisker brush arc across upper-right */}
          <path
            d="M522 126 C598 118, 686 156, 764 238 C798 274, 822 308, 844 342 C806 312, 772 280, 732 246 C666 190, 594 156, 514 148 Z"
            fill="url(#shang-dragon-gold)"
            opacity="0.72"
          />

          {/* Lower crimson ink sweep grounding the composition */}
          <path
            d="M238 574 C342 496, 468 470, 592 498 C684 518, 764 562, 824 618 C750 594, 678 558, 596 544 C478 524, 358 548, 256 604 Z"
            fill="url(#shang-dragon-crimson)"
            opacity="0.78"
          />
        </g>

        {/* Layer 2: Delicate glowing calligraphic golden energy trails (inspired by ref #3) */}
        <g filter="url(#shang-gold-glow)" opacity="0.88">
          <path
            d="M118 468 C218 430, 286 332, 396 292 C502 252, 608 264, 718 192 C770 158, 810 130, 848 118"
            stroke="url(#shang-energy-ribbon)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M168 358 C264 316, 360 362, 472 342 C594 320, 694 268, 796 314"
            stroke="url(#shang-energy-ribbon)"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M240 532 C346 476, 448 440, 566 456 C654 468, 744 432, 818 378"
            stroke="#FFB52E"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.62"
          />
        </g>

        {/* Layer 3: Dispersed golden calligraphic sparks & ember flecks */}
        <g fill="#FFE2A3" opacity="0.86">
          <circle cx="198" cy="488" r="2.2" />
          <circle cx="242" cy="436" r="1.5" />
          <circle cx="294" cy="346" r="1.8" />
          <circle cx="338" cy="276" r="1.3" />
          <circle cx="392" cy="238" r="2" />
          <circle cx="546" cy="182" r="1.7" />
          <circle cx="628" cy="138" r="2.2" />
          <circle cx="688" cy="154" r="1.4" />
          <circle cx="742" cy="204" r="1.9" />
          <circle cx="786" cy="252" r="1.4" />
          <circle cx="696" cy="432" r="1.6" />
          <circle cx="758" cy="402" r="1.8" />
        </g>
        <g fill="#FFB52E" opacity="0.72">
          <circle cx="222" cy="522" r="1.4" />
          <circle cx="268" cy="396" r="1.9" />
          <circle cx="426" cy="212" r="1.5" />
          <circle cx="586" cy="146" r="1.3" />
          <circle cx="654" cy="212" r="1.7" />
          <circle cx="716" cy="296" r="1.5" />
          <circle cx="798" cy="346" r="1.6" />
          <circle cx="316" cy="512" r="1.4" />
        </g>
        <g fill="#B91C24" opacity="0.62">
          <circle cx="282" cy="222" r="1.8" />
          <circle cx="512" cy="164" r="1.5" />
          <circle cx="774" cy="284" r="2" />
          <circle cx="642" cy="518" r="1.6" />
        </g>
      </svg>

      {/* Sparse slow-drifting golden embers & Ta Lo crimson petals */}
      <div className={styles.particles}>
        <span className={styles.goldSpark} />
        <span className={styles.goldSpark} />
        <span className={styles.goldSpark} />
        <span className={styles.petal} />
        <span className={styles.petal} />
      </div>
    </div>
  );
}
