import styles from "./ShuriVibraniumEffects.module.css";

export default function ShuriVibraniumEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="4"
      className={styles.wrapper}
    >
      {/* Royal violet & Wakandan gold atmospheric depth */}
      <div className={styles.atmosphere} />

      <svg
        viewBox="0 0 960 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Distressed panther edge texture */}
          <filter id="shuri-edge-rough" x="-14%" y="-14%" width="128%" height="128%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.036 0.064"
              numOctaves="3"
              seed="19"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Controlled violet bloom for eyes & kinetic discharge */}
          <filter id="shuri-violet-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="shuri-panther-fill" x1="480" y1="80" x2="480" y2="560" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#24103F" stopOpacity="0.88" />
            <stop offset="48%" stopColor="#4C1D95" stopOpacity="0.58" />
            <stop offset="86%" stopColor="#08060D" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#08060D" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="shuri-panther-edge" x1="250" y1="120" x2="710" y2="490" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.72" />
            <stop offset="32%" stopColor="#A855F7" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#D8B4FE" stopOpacity="0.74" />
            <stop offset="100%" stopColor="#4C1D95" stopOpacity="0.18" />
          </linearGradient>

          <linearGradient id="shuri-shock-arc" x1="120" y1="200" x2="840" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0" />
            <stop offset="35%" stopColor="#D8B4FE" stopOpacity="0.84" />
            <stop offset="68%" stopColor="#A855F7" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
          </linearGradient>

          {/* Mask dissolving lower edges into kinetic dust */}
          <mask id="shuri-panther-mask">
            <rect width="960" height="720" fill="white" />
            <linearGradient id="shuri-fade-y" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="white" />
              <stop offset="68%" stopColor="white" />
              <stop offset="96%" stopColor="black" />
            </linearGradient>
            <rect width="960" height="720" fill="url(#shuri-fade-y)" />
            <path d="M292 272 L364 316" stroke="black" strokeWidth="7" />
            <path d="M668 258 L594 312" stroke="black" strokeWidth="7" />
          </mask>
        </defs>

        {/* Layer 1: Expanding kinetic discharge waveform (slow 12s cycle) */}
        <g className={styles.shockwave} filter="url(#shuri-violet-glow)" opacity="0.68">
          <path
            d="M214 312 C240 206, 366 130, 480 132 C594 130, 720 206, 746 312"
            stroke="url(#shuri-shock-arc)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="64 26 112 34"
          />
          <path
            d="M174 374 C216 492, 344 558, 480 554 C616 558, 744 492, 786 374"
            stroke="url(#shuri-shock-arc)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="82 40 52 28"
          />
        </g>

        {/* Layer 2: Monumental ancestral panther head silhouette */}
        <g mask="url(#shuri-panther-mask)">
          <g filter="url(#shuri-edge-rough)" opacity="0.88">
            <path
              d="M480 108 L548 134 L634 86 L628 192 L696 276 L642 384 L554 468 L480 510 L406 468 L318 384 L264 276 L332 192 L326 86 L412 134 Z"
              fill="url(#shuri-panther-fill)"
              stroke="url(#shuri-panther-edge)"
              strokeWidth="2.2"
              strokeLinejoin="miter"
            />
          </g>

          {/* Angular Wakandan geometric inner crest lines (gold & violet) */}
          <g opacity="0.62">
            <path d="M480 144 L518 228 L480 282 L442 228 Z" stroke="#D4AF37" strokeWidth="1.2" />
            <path d="M352 152 L426 206 L378 264" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M608 152 L534 206 L582 264" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M308 308 L398 352 L444 438" stroke="#A855F7" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M652 308 L562 352 L516 438" stroke="#A855F7" strokeWidth="1.2" strokeLinecap="round" />
            {/* Restrained geometric nose/bridge facets */}
            <path d="M480 282 L480 398" stroke="#D8B4FE" strokeWidth="1" opacity="0.48" />
            <path d="M446 396 L480 424 L514 396" stroke="#D4AF37" strokeWidth="1.2" strokeLinecap="round" />
          </g>

          {/* Glowing ancestral lavender eyes */}
          <g filter="url(#shuri-violet-glow)" opacity="0.9">
            <polygon points="396,246 446,262 436,274 390,260" fill="#D8B4FE" />
            <polygon points="564,246 514,262 524,274 570,260" fill="#D8B4FE" />
          </g>
        </g>

        {/* Subtle Wakandan triangular frame accents */}
        <g stroke="#D4AF37" strokeWidth="0.9" opacity="0.34">
          <polygon points="214,212 232,188 250,212" />
          <polygon points="710,212 728,188 746,212" />
          <polygon points="246,438 262,462 278,438" stroke="#A855F7" />
          <polygon points="682,438 698,462 714,438" stroke="#A855F7" />
        </g>

        {/* Sparse violet & gold kinetic fragments */}
        <g fill="#D8B4FE" opacity="0.78">
          <circle cx="268" cy="242" r="1.8" />
          <circle cx="332" cy="144" r="1.4" />
          <circle cx="644" cy="136" r="1.8" />
          <circle cx="716" cy="296" r="1.6" />
          <circle cx="302" cy="412" r="1.5" />
        </g>
        <g fill="#D4AF37" opacity="0.68">
          <circle cx="236" cy="342" r="1.4" />
          <circle cx="732" cy="368" r="1.5" />
          <circle cx="480" cy="86" r="1.6" />
        </g>
      </svg>

      {/* Sparse inward-drifting kinetic motes */}
      <div className={styles.particles}>
        <span className={styles.violetMote} />
        <span className={styles.violetMote} />
        <span className={styles.violetMote} />
        <span className={styles.goldMote} />
        <span className={styles.goldMote} />
      </div>
    </div>
  );
}
