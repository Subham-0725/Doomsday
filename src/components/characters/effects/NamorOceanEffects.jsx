import styles from "./NamorOceanEffects.module.css";

export default function NamorOceanEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="4"
      className={styles.wrapper}
    >
      {/* Abyssal jade & aquatic cyan underwater caustic atmosphere */}
      <div className={styles.atmosphere} />

      {/* Subtle descending underwater light rays */}
      <div className={styles.lightShafts} />

      <svg
        viewBox="0 0 960 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Weathered jade & bronze stone texture filter */}
          <filter id="namor-stone-rough" x="-14%" y="-14%" width="128%" height="128%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.038 0.056"
              numOctaves="3"
              seed="27"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="7"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter id="namor-aqua-glow" x="-22%" y="-22%" width="144%" height="144%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="namor-jade-ring" x1="260" y1="140" x2="700" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#064E50" stopOpacity="0.88" />
            <stop offset="38%" stopColor="#14B8A6" stopOpacity="0.58" />
            <stop offset="74%" stopColor="#927344" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#031719" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="namor-plume-grad" x1="160" y1="480" x2="790" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#064E50" stopOpacity="0.1" />
            <stop offset="34%" stopColor="#14B8A6" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#67E8F9" stopOpacity="0.72" />
            <stop offset="92%" stopColor="#C6AC7C" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#927344" stopOpacity="0.14" />
          </linearGradient>

          <linearGradient id="namor-current-grad" x1="80" y1="380" x2="880" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67E8F9" stopOpacity="0" />
            <stop offset="30%" stopColor="#67E8F9" stopOpacity="0.72" />
            <stop offset="64%" stopColor="#14B8A6" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#CCFBF1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Ancient carved-stone jade medallion arcs behind Namor's shoulders */}
        <g opacity="0.58" filter="url(#namor-stone-rough)">
          <circle
            cx="480"
            cy="320"
            r="224"
            stroke="url(#namor-jade-ring)"
            strokeWidth="18"
            strokeDasharray="110 26 74 22"
          />
          <circle
            cx="480"
            cy="320"
            r="192"
            stroke="#C6AC7C"
            strokeWidth="2.2"
            strokeDasharray="24 18 54 16"
            opacity="0.62"
          />
        </g>

        {/* Layer 2: Stepped Mesoamerican-inspired ornamental corner motifs */}
        <g stroke="#C6AC7C" strokeWidth="1.2" opacity="0.42">
          <path d="M236 232 L236 208 L260 208 L260 192 L284 192" />
          <path d="M724 232 L724 208 L700 208 L700 192 L676 192" />
          <path d="M254 446 L278 446 L278 468 L300 468" stroke="#14B8A6" />
          <path d="M706 446 L682 446 L682 468 L660 468" stroke="#14B8A6" />
        </g>

        {/* Layer 3: Stylized feathered serpent crest arcs (distinct from Shang-Chi's dragon) */}
        <g filter="url(#namor-stone-rough)" opacity="0.86">
          {/* Upper coiling plumed serpent arc */}
          <path
            d="M238 408 C222 288, 294 148, 444 128 C578 110, 696 176, 738 292 C694 220, 588 164, 464 176 C348 188, 286 286, 288 402 Z"
            fill="url(#namor-plume-grad)"
          />
          {/* Carved golden-jade plume vanes along serpent crest */}
          <path d="M312 192 L274 136 L340 162 Z" fill="#C6AC7C" opacity="0.72" />
          <path d="M386 146 L362 88 L422 128 Z" fill="#14B8A6" opacity="0.78" />
          <path d="M472 126 L478 72 L516 122 Z" fill="#C6AC7C" opacity="0.74" />
          <path d="M562 134 L596 92 L608 148 Z" fill="#67E8F9" opacity="0.62" />
          <path d="M644 172 L696 144 L678 198 Z" fill="#14B8A6" opacity="0.68" />
          {/* Lower serpent coil fading into the underwater currents */}
          <path
            d="M292 486 C366 544, 514 558, 634 494 C702 458, 742 396, 756 332 C724 392, 678 438, 608 468 C506 512, 390 506, 308 462 Z"
            fill="url(#namor-plume-grad)"
            opacity="0.74"
          />
        </g>

        {/* Layer 4: Smooth underwater ocean currents */}
        <g filter="url(#namor-aqua-glow)" opacity="0.82">
          <path
            d="M54 342 C210 296, 344 388, 504 346 C664 304, 774 260, 916 298"
            stroke="url(#namor-current-grad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={`${styles.currentFlow} ${styles.flowOne}`}
          />
          <path
            d="M92 468 C252 426, 386 486, 548 446 C698 408, 796 426, 912 392"
            stroke="url(#namor-current-grad)"
            strokeWidth="1.9"
            strokeLinecap="round"
            className={`${styles.currentFlow} ${styles.flowTwo}`}
          />
          <path
            d="M128 228 C278 242, 412 192, 576 218 C706 238, 804 202, 902 184"
            stroke="#67E8F9"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.48"
          />
        </g>

        {/* Sparse static jade & seafoam flecks */}
        <g fill="#CCFBF1" opacity="0.76">
          <circle cx="242" cy="318" r="1.8" />
          <circle cx="348" cy="186" r="1.4" />
          <circle cx="626" cy="212" r="1.6" />
          <circle cx="712" cy="382" r="1.8" />
          <circle cx="524" cy="524" r="1.5" />
        </g>
        <g fill="#C6AC7C" opacity="0.68">
          <circle cx="288" cy="436" r="1.4" />
          <circle cx="696" cy="176" r="1.6" />
          <circle cx="446" cy="108" r="1.4" />
        </g>
      </svg>

      {/* Sparse slow-rising underwater bubbles */}
      <div className={styles.bubbles}>
        <span className={styles.bubble} />
        <span className={styles.bubble} />
        <span className={styles.bubble} />
        <span className={styles.bubble} />
        <span className={styles.bubble} />
      </div>
    </div>
  );
}
