import styles from "./SteveStarEffects.module.css";

export default function SteveStarEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="11"
      className={styles.wrapper}
    >
      {/* Subtle battlefield navy / amber / crimson atmospheric depth behind Steve */}
      <div className={styles.atmosphere} />

      <svg
        viewBox="0 0 960 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Rough distressed brush filter matching Doctor Doom & Thor's craft */}
          <filter id="steve-rough" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.028 0.085"
              numOctaves="3"
              seed="23"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="11"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Finer weathered edge filter for the shattered star silhouette */}
          <filter id="steve-shatter" x="-18%" y="-18%" width="136%" height="136%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.055 0.042"
              numOctaves="4"
              seed="7"
              result="grain"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="grain"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Subtle glow only on thin fissure lines — never a solid neon halo */}
          <filter id="steve-fissure-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Steel-blue dominant paint slash (~60% visual weight) */}
          <linearGradient id="steve-blue-slash" x1="120" y1="160" x2="820" y2="610" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#080E1B" stopOpacity="0.1" />
            <stop offset="28%" stopColor="#2563EB" stopOpacity="0.72" />
            <stop offset="68%" stopColor="#1D4ED8" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#BFC5CE" stopOpacity="0.14" />
          </linearGradient>

          <linearGradient id="steve-blue-counter" x1="220" y1="560" x2="760" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.14" />
            <stop offset="48%" stopColor="#3B82F6" stopOpacity="0.46" />
            <stop offset="88%" stopColor="#080E1B" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#BFC5CE" stopOpacity="0.06" />
          </linearGradient>

          {/* Restrained crimson battle-scar slash (~25% accent weight) */}
          <linearGradient id="steve-crimson-slash" x1="160" y1="220" x2="740" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B91C2C" stopOpacity="0.06" />
            <stop offset="36%" stopColor="#B91C2C" stopOpacity="0.72" />
            <stop offset="72%" stopColor="#7F1D1D" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#D4A574" stopOpacity="0.12" />
          </linearGradient>

          {/* Shattered star core body: dark gunmetal charcoal with subtle steel & crimson wash */}
          <linearGradient id="steve-star-fill" x1="250" y1="120" x2="700" y2="620" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" stopOpacity="0.88" />
            <stop offset="42%" stopColor="#0C1322" stopOpacity="0.92" />
            <stop offset="76%" stopColor="#231218" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#080E1B" stopOpacity="0.75" />
          </linearGradient>

          {/* Weathered star edge stroke blending steel blue, silver & crimson */}
          <linearGradient id="steve-star-edge" x1="200" y1="150" x2="770" y2="560" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BFC5CE" stopOpacity="0.82" />
            <stop offset="28%" stopColor="#2563EB" stopOpacity="0.9" />
            <stop offset="56%" stopColor="#B91C2C" stopOpacity="0.86" />
            <stop offset="82%" stopColor="#D4A574" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.32" />
          </linearGradient>

          {/* Inner shattered crack highlight */}
          <linearGradient id="steve-crack-grad" x1="360" y1="180" x2="620" y2="520" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2EEE4" stopOpacity="0.86" />
            <stop offset="45%" stopColor="#B91C2C" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#D4A574" stopOpacity="0.35" />
          </linearGradient>

          {/* Distressed mask carving realistic fractures out of the star */}
          <mask id="steve-star-fracture">
            <rect width="960" height="800" fill="white" />
            {/* Diagonal fracture gaps */}
            <path
              d="M368 104 L438 258 L412 318 L482 406 L466 476"
              stroke="black"
              strokeWidth="12"
              strokeLinecap="square"
            />
            <path
              d="M208 296 L354 342 L408 320 L512 372 L674 340 L768 378"
              stroke="black"
              strokeWidth="7"
              strokeLinecap="square"
            />
            {/* Chipped edges & battle scratches */}
            <path d="M598 192 L652 248 L636 270 L584 214 Z" fill="black" />
            <path d="M292 480 L348 446 L360 464 L302 504 Z" fill="black" />
            <path d="M484 522 L532 588 L508 600 L470 536 Z" fill="black" />
            <path d="M270 250 L420 356" stroke="black" strokeWidth="3.5" />
            <path d="M680 230 L520 350" stroke="black" strokeWidth="2.8" />
            <path d="M446 210 L468 310" stroke="black" strokeWidth="2.2" />
            <path d="M562 430 L640 520" stroke="black" strokeWidth="3.2" />
          </mask>
        </defs>

        {/* Layer 1: Asymmetric diagonal distressed brush strokes (inspired by ref #1) */}
        <g filter="url(#steve-rough)" opacity="0.86">
          <path
            d="M110 198 L252 152 L548 344 L830 518 L776 588 L466 410 L176 266 Z"
            fill="url(#steve-blue-slash)"
          />
          <path
            d="M208 532 L428 386 L724 198 L792 254 L498 442 L258 584 Z"
            fill="url(#steve-blue-counter)"
            opacity="0.8"
          />
          {/* Crimson distressed paint slashes crossing behind shoulders */}
          <path
            d="M172 288 L302 246 L526 404 L718 524 L682 562 L478 446 L216 322 Z"
            fill="url(#steve-crimson-slash)"
            opacity="0.85"
          />
          <path
            d="M524 176 L640 128 L772 214 L732 252 L572 198 Z"
            fill="#B91C2C"
            opacity="0.48"
          />
          {/* Thin brushed metallic silver scrape */}
          <path
            d="M242 230 L488 386 L690 486 L682 496 L472 396 L232 240 Z"
            fill="#BFC5CE"
            opacity="0.32"
          />
        </g>

        {/* Layer 2: The Shattered Five-Pointed Star (asymmetrically rotated & masked) */}
        <g transform="rotate(-7 485 375)" mask="url(#steve-star-fracture)">
          {/* Outer feathered charcoal aura */}
          <path
            d="M485 112 L552 286 L740 292 L592 406 L644 584 L485 480 L326 584 L378 406 L230 292 L418 286 Z"
            fill="#060B16"
            opacity="0.72"
            filter="url(#steve-shatter)"
          />
          {/* Core weathered dark metallic star body */}
          <path
            d="M485 124 L548 292 L726 298 L586 406 L634 574 L485 474 L336 574 L384 406 L244 298 L422 292 Z"
            fill="url(#steve-star-fill)"
            stroke="url(#steve-star-edge)"
            strokeWidth="4.2"
            strokeLinejoin="miter"
            filter="url(#steve-shatter)"
          />
          {/* Interior scratched brush marks across the star face */}
          <g opacity="0.52" filter="url(#steve-rough)">
            <path d="M312 310 L520 356 L496 376 L296 330 Z" fill="#2563EB" opacity="0.5" />
            <path d="M460 184 L506 346 L486 356 L444 198 Z" fill="#BFC5CE" opacity="0.34" />
            <path d="M428 404 L608 504 L586 524 L414 422 Z" fill="#B91C2C" opacity="0.58" />
            <path d="M358 518 L478 430 L490 444 L376 532 Z" fill="#D4A574" opacity="0.28" />
          </g>
        </g>

        {/* Layer 3: Razor-sharp metallic fissure highlights & crimson rim cracks */}
        <g transform="rotate(-7 485 375)" filter="url(#steve-fissure-glow)" opacity="0.86">
          <path
            d="M485 130 L468 206 L442 268 L416 322 L476 406 L464 468"
            stroke="url(#steve-crack-grad)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M250 302 L348 338 L412 322 L512 368 L664 342 L724 306"
            stroke="#3B82F6"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          <path
            d="M490 132 L518 228 L552 292"
            stroke="#F2EEE4"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.76"
          />
          <path
            d="M584 408 L630 558"
            stroke="#B91C2C"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M338 564 L388 412 L264 316"
            stroke="#BFC5CE"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.54"
          />
        </g>

        {/* Layer 4: Detached flying metallic/crimson shards radiating diagonally */}
        <g transform="rotate(-7 485 375)" opacity="0.85">
          {/* Upper-right shards */}
          <polygon points="622,196 654,182 642,216" fill="#2563EB" opacity="0.72" />
          <polygon points="688,236 724,224 706,250" fill="#BFC5CE" opacity="0.65" />
          <polygon points="754,274 796,260 774,292" fill="#B91C2C" opacity="0.7" />
          <polygon points="562,144 584,122 590,152" fill="#D4A574" opacity="0.56" />
          <polygon points="452,82 474,64 468,94" fill="#BFC5CE" opacity="0.62" />
          {/* Left-upper & diagonal shards */}
          <polygon points="212,262 184,244 198,278" fill="#2563EB" opacity="0.68" />
          <polygon points="178,318 148,326 172,344" fill="#B91C2C" opacity="0.62" />
          <polygon points="318,196 300,174 328,182" fill="#BFC5CE" opacity="0.58" />
          {/* Lower scattering debris */}
          <polygon points="282,534 256,554 274,564" fill="#3B82F6" opacity="0.6" />
          <polygon points="668,546 704,566 680,582" fill="#B91C2C" opacity="0.66" />
          <polygon points="720,468 752,478 730,494" fill="#BFC5CE" opacity="0.52" />
          <polygon points="494,616 516,642 490,636" fill="#D4A574" opacity="0.45" />
        </g>

        {/* Sparse static dust & metallic flecks */}
        <g fill="#D4A574" opacity="0.68">
          <circle cx="242" cy="212" r="1.5" />
          <circle cx="388" cy="148" r="1.3" />
          <circle cx="614" cy="176" r="1.7" />
          <circle cx="748" cy="396" r="1.5" />
          <circle cx="294" cy="492" r="1.4" />
        </g>
        <g fill="#BFC5CE" opacity="0.56">
          <circle cx="536" cy="118" r="1.2" />
          <circle cx="702" cy="214" r="1.4" />
          <circle cx="192" cy="378" r="1.3" />
          <circle cx="642" cy="594" r="1.5" />
        </g>
      </svg>

      {/* Sparse slow-drifting battlefield embers (CSS-only, reduced-motion safe) */}
      <div className={styles.embers}>
        <span className={styles.ember} />
        <span className={styles.ember} />
        <span className={styles.ember} />
        <span className={styles.ember} />
        <span className={styles.ember} />
      </div>
    </div>
  );
}
