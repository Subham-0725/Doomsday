import styles from "./DeadpoolChaosEffects.module.css";

export default function DeadpoolChaosEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="4"
      className={styles.wrapper}
    >
      {/* Moody urban crimson & charcoal atmospheric wash */}
      <div className={styles.atmosphere} />

      <svg
        viewBox="0 0 960 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Distressed spray-paint & torn-edge filter */}
          <filter id="dp-spray-rough" x="-16%" y="-16%" width="132%" height="132%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04 0.06"
              numOctaves="3"
              seed="17"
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

          {/* Katana metallic blade bevel */}
          <linearGradient id="dp-blade-silver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#C0C5CE" stopOpacity="0.78" />
            <stop offset="78%" stopColor="#475569" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#202024" stopOpacity="0.4" />
          </linearGradient>

          {/* Crimson spray-paint emblem fill */}
          <linearGradient id="dp-emblem-red" x1="260" y1="120" x2="700" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF4545" stopOpacity="0.9" />
            <stop offset="42%" stopColor="#DC2626" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#991B1B" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#7F1018" stopOpacity="0.78" />
          </linearGradient>

          {/* Comic halftone pattern */}
          <pattern id="dp-halftone" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#FF4545" opacity="0.22" />
          </pattern>
        </defs>

        {/* Layer 1: Subtle comic halftone & crimson graffiti splash behind emblem */}
        <g opacity="0.72">
          <rect x="210" y="130" width="540" height="400" fill="url(#dp-halftone)" opacity="0.55" />
          <g filter="url(#dp-spray-rough)">
            <path
              d="M170 290 C280 236, 420 264, 580 202 C690 160, 770 168, 832 214 C746 238, 636 276, 512 316 C378 360, 268 372, 162 344 Z"
              fill="#7F1018"
              opacity="0.56"
            />
            <path
              d="M220 456 C350 412, 520 434, 718 394 C770 384, 804 398, 818 424 C694 468, 520 492, 342 486 Z"
              fill="#991B1B"
              opacity="0.44"
            />
          </g>
        </g>

        {/* Layer 2: Crossed decorative katana silhouettes behind the emblem */}
        <g className={styles.katanaCross} opacity="0.88">
          {/* Left-to-right diagonal blade */}
          <g transform="rotate(-40 480 326)">
            <rect x="470" y="42" width="20" height="560" rx="2" fill="url(#dp-blade-silver)" stroke="#E5E7EB" strokeWidth="0.9" strokeOpacity="0.45" />
            <line x1="477" y1="54" x2="477" y2="480" stroke="#F8FAFC" strokeWidth="1.2" opacity="0.6" />
            {/* Tsuba guard */}
            <rect x="454" y="492" width="52" height="9" rx="2" fill="#202024" stroke="#C0C5CE" strokeWidth="1" />
            {/* Wrapped hilt */}
            <rect x="468" y="502" width="24" height="106" rx="2" fill="#18181B" stroke="#7F1018" strokeWidth="1.2" />
            <path d="M468 518 L492 532 M468 542 L492 556 M468 566 L492 580" stroke="#DC2626" strokeWidth="2.4" opacity="0.7" />
          </g>
          {/* Right-to-left diagonal blade */}
          <g transform="rotate(40 480 326)">
            <rect x="470" y="42" width="20" height="560" rx="2" fill="url(#dp-blade-silver)" stroke="#E5E7EB" strokeWidth="0.9" strokeOpacity="0.45" />
            <line x1="483" y1="54" x2="483" y2="480" stroke="#F8FAFC" strokeWidth="1.2" opacity="0.6" />
            <rect x="454" y="492" width="52" height="9" rx="2" fill="#202024" stroke="#C0C5CE" strokeWidth="1" />
            <rect x="468" y="502" width="24" height="106" rx="2" fill="#18181B" stroke="#7F1018" strokeWidth="1.2" />
            <path d="M468 518 L492 532 M468 542 L492 556 M468 566 L492 580" stroke="#DC2626" strokeWidth="2.4" opacity="0.7" />
          </g>
        </g>

        {/* Layer 3: Monumental distressed Deadpool emblem */}
        <g filter="url(#dp-spray-rough)" className={styles.emblem} opacity="0.86">
          <circle cx="480" cy="326" r="184" fill="#0D0D0F" stroke="url(#dp-emblem-red)" strokeWidth="26" />
          {/* Vertical center divider bar */}
          <rect x="467" y="138" width="26" height="376" fill="url(#dp-emblem-red)" />
          {/* Expressive stylized white eyes */}
          <path d="M352 292 L434 328 L428 348 L342 320 Z" fill="#E5E7EB" opacity="0.92" />
          <path d="M608 292 L526 328 L532 348 L618 320 Z" fill="#E5E7EB" opacity="0.92" />
        </g>

        {/* Distressed crimson paint splatters & drips */}
        <g fill="#DC2626" opacity="0.74">
          <circle cx="268" cy="212" r="5" />
          <circle cx="252" cy="226" r="2.8" />
          <circle cx="696" cy="236" r="6" />
          <circle cx="716" cy="224" r="3" />
          <circle cx="312" cy="488" r="4.2" />
          <circle cx="648" cy="496" r="5.5" />
          <circle cx="668" cy="516" r="2.5" />
          {/* Subtle paint drips below emblem */}
          <rect x="366" y="492" width="4" height="38" rx="2" opacity="0.58" />
          <rect x="594" y="486" width="3.5" height="46" rx="1.8" opacity="0.52" />
        </g>
        <g fill="#E5E7EB" opacity="0.54">
          <circle cx="298" cy="186" r="2" />
          <circle cx="672" cy="196" r="2.2" />
          <circle cx="234" cy="368" r="1.8" />
          <circle cx="728" cy="356" r="1.8" />
        </g>
      </svg>

      {/* Minimal slow-drifting urban ash */}
      <div className={styles.ash}>
        <span className={styles.speck} />
        <span className={styles.speck} />
        <span className={styles.speck} />
        <span className={styles.speck} />
      </div>
    </div>
  );
}
