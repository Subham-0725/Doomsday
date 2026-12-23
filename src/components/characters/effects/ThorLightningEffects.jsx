import styles from "./ThorLightningEffects.module.css";

export default function ThorLightningEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="11"
      className={styles.wrapper}
    >
      {/* Subtle atmospheric energy wash behind head and shoulders (~70% blue / ~30% gold) */}
      <div className={styles.auraWash} />

      <svg
        viewBox="0 0 920 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Distressed brush edge filter inspired by Doctor Doom's painted motif */}
          <filter id="thor-brush-rough" x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.032 0.09"
              numOctaves="3"
              seed="14"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="13"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Controlled lightning glow — luminous core without neon haze */}
          <filter id="thor-bolt-glow-blue" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5.5" result="blur1" />
            <feGaussianBlur stdDeviation="14" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="thor-bolt-glow-gold" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" result="blur1" />
            <feGaussianBlur stdDeviation="12" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Electric blue brush stroke gradients (~70% visual weight) */}
          <linearGradient id="thor-stroke-primary" x1="110" y1="620" x2="770" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.1" />
            <stop offset="32%" stopColor="#00BFFF" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#2563EB" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.24" />
          </linearGradient>

          <linearGradient id="thor-stroke-secondary" x1="210" y1="140" x2="680" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00BFFF" stopOpacity="0.18" />
            <stop offset="45%" stopColor="#2563EB" stopOpacity="0.64" />
            <stop offset="85%" stopColor="#00BFFF" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.12" />
          </linearGradient>

          {/* Divine gold angular slash gradient (~30% accent weight) */}
          <linearGradient id="thor-gold-slash" x1="160" y1="530" x2="650" y2="190" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFB800" stopOpacity="0.08" />
            <stop offset="40%" stopColor="#FFB800" stopOpacity="0.85" />
            <stop offset="76%" stopColor="#FFE6A0" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#FFB800" stopOpacity="0.12" />
          </linearGradient>

          {/* Reference-inspired main diagonal bolt: gold (left) → white → electric blue (upper-right) */}
          <linearGradient id="thor-bolt-bridge" x1="95" y1="575" x2="845" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFB800" stopOpacity="0.25" />
            <stop offset="28%" stopColor="#FFB800" stopOpacity="0.98" />
            <stop offset="48%" stopColor="#FFE6A0" stopOpacity="1" />
            <stop offset="66%" stopColor="#E0F2FE" stopOpacity="1" />
            <stop offset="84%" stopColor="#00BFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.3" />
          </linearGradient>

          {/* Secondary branching blue bolts */}
          <linearGradient id="thor-branch-blue" x1="480" y1="260" x2="770" y2="560" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#00BFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.05" />
          </linearGradient>

          {/* Secondary branching gold bolts */}
          <linearGradient id="thor-branch-gold" x1="360" y1="410" x2="105" y2="305" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE6A0" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#FFB800" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FFB800" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layer 1: Asymmetrical distressed electric-blue brush strokes behind shoulders */}
        <g filter="url(#thor-brush-rough)" opacity="0.88">
          <path
            d="M150 495 L235 375 L340 285 L515 160 L665 112 L738 148 L592 260 L442 365 L285 498 L195 548 Z"
            fill="url(#thor-stroke-primary)"
          />
          <path
            d="M275 182 L348 164 L505 335 L645 470 L612 528 L465 405 L312 246 Z"
            fill="url(#thor-stroke-secondary)"
            opacity="0.82"
          />
          {/* Narrower angular electric-blue splinter stroke */}
          <path
            d="M490 120 L558 104 L672 225 L790 296 L760 338 L615 245 Z"
            fill="#00BFFF"
            opacity="0.34"
          />
          {/* Deep royal blue counterweight slash near right shoulder */}
          <path
            d="M365 510 L545 360 L768 238 L810 278 L585 420 L405 560 Z"
            fill="#2563EB"
            opacity="0.48"
          />
          {/* Focused divine-gold angular brush strike (restrained 30% accent) */}
          <path
            d="M210 470 L328 388 L465 305 L610 198 L636 220 L488 340 L338 446 L232 504 Z"
            fill="url(#thor-gold-slash)"
            opacity="0.56"
          />
        </g>

        {/* Layer 2: Primary diagonal golden-to-electric-blue lightning arc */}
        <g filter="url(#thor-bolt-glow-blue)">
          {/* Outer atmospheric energy filament */}
          <path
            d="M88 552 L146 534 L196 492 L248 486 L302 440 L358 430 L404 378 L468 362 L512 318 L572 292 L620 242 L682 224 L738 176 L798 142 L850 86"
            stroke="url(#thor-bolt-bridge)"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.88"
          />
          {/* Razor-sharp inner white-hot core */}
          <path
            d="M112 544 L148 533 L197 492 L248 486 L302 440 L358 430 L404 378 L468 362 L512 318 L572 292 L620 242 L682 224 L738 176 L798 142 L840 96"
            stroke="#E0F2FE"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.92"
          />
        </g>

        {/* Layer 3: Irregular branching electric-blue forks (upper-right & right edge) */}
        <g filter="url(#thor-bolt-glow-blue)" opacity="0.82">
          <path
            d="M572 292 L614 334 L636 378 L692 422 L724 476"
            stroke="url(#thor-branch-blue)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M636 378 L624 428 L646 472"
            stroke="#00BFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          <path
            d="M682 224 L730 250 L784 244 L828 286"
            stroke="url(#thor-branch-blue)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M620 242 L612 184 L582 146 L596 98"
            stroke="#00BFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <path
            d="M738 176 L748 118 L776 74"
            stroke="#E0F2FE"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />
        </g>

        {/* Layer 4: Irregular branching divine-gold forks (left & lower-left) */}
        <g filter="url(#thor-bolt-glow-gold)" opacity="0.88">
          <path
            d="M358 430 L328 386 L268 370 L212 332 L152 318"
            stroke="url(#thor-branch-gold)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M248 486 L220 538 L174 584 L132 618"
            stroke="url(#thor-branch-gold)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M302 440 L312 496 L282 544 L298 594"
            stroke="#FFB800"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          <path
            d="M468 362 L494 416 L478 468 L516 516"
            stroke="#FFE6A0"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.58"
          />
        </g>

        {/* Sparse static ember/spark particles near the bolt path */}
        <g fill="#FFE6A0" opacity="0.75">
          <circle cx="192" cy="526" r="1.8" />
          <circle cx="288" cy="402" r="1.4" />
          <circle cx="344" cy="466" r="1.6" />
          <circle cx="422" cy="354" r="1.5" />
          <circle cx="548" cy="264" r="1.3" />
          <circle cx="648" cy="266" r="1.6" />
        </g>
        <g fill="#E0F2FE" opacity="0.72">
          <circle cx="696" cy="186" r="1.8" />
          <circle cx="762" cy="204" r="1.4" />
          <circle cx="614" cy="164" r="1.3" />
          <circle cx="718" cy="402" r="1.5" />
        </g>
      </svg>

      {/* Restrained golden-blue activation pulse near Stormbreaker (animated slowly by GSAP) */}
      <div data-storm-pulse className={styles.stormbreakerGlow} />
    </div>
  );
}
