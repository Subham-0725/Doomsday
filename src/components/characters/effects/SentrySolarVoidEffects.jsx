import styles from "./SentrySolarVoidEffects.module.css";

export default function SentrySolarVoidEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="11"
      className={styles.wrapper}
    >
      {/* Split atmospheric contrast: radiant solar amber vs. abyssal midnight Void */}
      <div className={styles.solarVoidWash} />

      <svg
        viewBox="0 0 960 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Distressed solar plasma edge texture */}
          <filter id="sentry-plasma-rough" x="-16%" y="-16%" width="132%" height="132%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.03 0.06"
              numOctaves="3"
              seed="42"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Subtle golden corona glow — bright core without washing out the background */}
          <filter id="sentry-solar-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Solar plasma arc gradient */}
          <linearGradient id="sentry-corona-gold" x1="180" y1="160" x2="720" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.96" />
            <stop offset="34%" stopColor="#FFD76A" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#FFB800" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFB800" stopOpacity="0" />
          </linearGradient>

          {/* Sweeping left-side solar flare gradient */}
          <linearGradient id="sentry-flare-left" x1="480" y1="300" x2="90" y2="390" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0.92" />
            <stop offset="38%" stopColor="#FFD76A" stopOpacity="0.74" />
            <stop offset="76%" stopColor="#FFB800" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#030305" stopOpacity="0" />
          </linearGradient>

          {/* Void dark tendril fill with restrained midnight-blue edge depth */}
          <linearGradient id="sentry-void-fill" x1="880" y1="180" x2="380" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#030305" stopOpacity="0.96" />
            <stop offset="52%" stopColor="#08090D" stopOpacity="0.88" />
            <stop offset="86%" stopColor="#101C38" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#030305" stopOpacity="0" />
          </linearGradient>

          {/* Mask carving organic Void interruptions into the fractured solar corona */}
          <mask id="sentry-corona-fracture">
            <rect width="960" height="800" fill="white" />
            <path d="M565 110 L515 245 L585 280 L670 165 Z" fill="black" />
            <path d="M620 350 L780 390 L760 445 L595 395 Z" fill="black" />
            <path d="M350 475 L465 440 L440 545 L320 530 Z" fill="black" />
            <path d="M475 295 L610 190" stroke="black" strokeWidth="14" />
            <path d="M530 400 L690 500" stroke="black" strokeWidth="10" />
          </mask>
        </defs>

        {/* Layer 1: Fractured Solar Corona arcs framing Sentry (no competing solid eclipse disc) */}
        <g
          data-solar-pulse
          mask="url(#sentry-corona-fracture)"
          filter="url(#sentry-solar-glow)"
        >
          {/* Outer distressed solar plasma ring arcs */}
          <g filter="url(#sentry-plasma-rough)" opacity="0.86">
            <path
              d="M275 340 A218 218 0 0 1 560 124"
              stroke="url(#sentry-corona-gold)"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M292 435 A208 208 0 0 1 482 140"
              stroke="#FFD76A"
              strokeWidth="9"
              strokeLinecap="round"
              opacity="0.78"
            />
            <path
              d="M652 212 A218 218 0 0 1 674 476"
              stroke="url(#sentry-corona-gold)"
              strokeWidth="14"
              strokeLinecap="round"
              opacity="0.58"
            />
            <path
              d="M326 484 A210 210 0 0 0 582 528"
              stroke="#FFB800"
              strokeWidth="11"
              strokeLinecap="round"
              opacity="0.54"
            />
          </g>

          {/* Crisp luminous inner golden-white prominence filaments */}
          <path
            d="M302 276 A194 194 0 0 1 536 138"
            stroke="#FFF4D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M648 258 A188 188 0 0 1 654 446"
            stroke="#FFD76A"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.72"
          />
        </g>

        {/* Layer 2: Flowing curved solar plasma flares sweeping outward (not lightning) */}
        <g filter="url(#sentry-plasma-rough)" opacity="0.82">
          <path
            d="M446 276 C362 246, 250 284, 128 342 C226 322, 326 318, 434 332 Z"
            fill="url(#sentry-flare-left)"
          />
          <path
            d="M428 360 C342 380, 240 426, 152 486 C262 456, 356 424, 444 402 Z"
            fill="url(#sentry-flare-left)"
            opacity="0.72"
          />
          <path
            d="M524 186 C482 128, 410 92, 324 84 C394 114, 446 154, 490 208 Z"
            fill="#FFD76A"
            opacity="0.56"
          />
        </g>

        {/* Layer 3: Asymmetric Void tendrils invading & consuming the right/lower-right corona */}
        <g filter="url(#sentry-plasma-rough)" opacity="0.92">
          <path
            d="M910 132 C790 156, 682 228, 566 248 C638 282, 742 238, 862 212 Z"
            fill="url(#sentry-void-fill)"
            stroke="rgba(16, 28, 56, 0.55)"
            strokeWidth="1.4"
          />
          <path
            d="M926 346 C792 318, 694 366, 564 388 C654 432, 766 410, 916 446 Z"
            fill="url(#sentry-void-fill)"
            stroke="rgba(16, 28, 56, 0.45)"
            strokeWidth="1.2"
          />
          <path
            d="M788 576 C688 518, 584 486, 488 512 C568 558, 668 592, 796 654 Z"
            fill="url(#sentry-void-fill)"
            opacity="0.88"
          />
          {/* Fine dark fracture edges slicing across golden dust */}
          <path
            d="M664 148 C624 210, 586 260, 534 294"
            stroke="#08090D"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.86"
          />
        </g>

        {/* Layer 4: Subtle suspended levitation debris & golden plasma flecks */}
        <g fill="#101C38" opacity="0.72">
          <polygon points="348,602 362,594 358,612 342,610" />
          <polygon points="622,618 638,610 634,626 618,624" />
          <polygon points="274,548 284,544 282,556" />
          <polygon points="712,526 726,518 724,534" />
        </g>
        <g fill="#FFF4D6" opacity="0.8">
          <circle cx="268" cy="316" r="1.8" />
          <circle cx="342" cy="242" r="1.4" />
          <circle cx="418" cy="186" r="2" />
          <circle cx="516" cy="136" r="1.5" />
          <circle cx="212" cy="402" r="1.6" />
          <circle cx="308" cy="456" r="1.3" />
        </g>
        <g fill="#FFB800" opacity="0.68">
          <circle cx="468" cy="512" r="1.7" />
          <circle cx="586" cy="548" r="1.4" />
          <circle cx="652" cy="318" r="1.6" />
          <circle cx="378" cy="586" r="1.5" />
        </g>
      </svg>

      {/* Sparse slow-drifting golden dust & abyssal motes */}
      <div className={styles.particles}>
        <span className={styles.solarMote} />
        <span className={styles.solarMote} />
        <span className={styles.solarMote} />
        <span className={styles.voidMote} />
        <span className={styles.voidMote} />
      </div>
    </div>
  );
}
