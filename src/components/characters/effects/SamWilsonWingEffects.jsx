import styles from "./SamWilsonWingEffects.module.css";

export default function SamWilsonWingEffects() {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="4"
      className={styles.wrapper}
    >
      {/* Subtle atmospheric glow tying wings into the stormy D.C. sky */}
      <div className={styles.atmosphere} />

      <svg
        viewBox="0 0 1000 640"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Brushed titanium top bevel */}
          <linearGradient id="sam-ti-light" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#CBD5E1" stopOpacity="0.82" />
            <stop offset="76%" stopColor="#64748B" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.45" />
          </linearGradient>

          {/* Dark gunmetal steel under-plate */}
          <linearGradient id="sam-ti-dark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#1E293B" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#091120" stopOpacity="0.78" />
          </linearGradient>

          {/* Subtle vibranium energy rim */}
          <linearGradient id="sam-ti-glow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0" />
            <stop offset="45%" stopColor="#7DD3FC" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#E5E7EB" stopOpacity="0.92" />
          </linearGradient>

          {/* Soft atmospheric condensation streak */}
          <linearGradient id="sam-wind-streak" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E5E7EB" stopOpacity="0" />
            <stop offset="32%" stopColor="#E5E7EB" stopOpacity="0.65" />
            <stop offset="68%" stopColor="#7DD3FC" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#E5E7EB" stopOpacity="0" />
          </linearGradient>

          <filter id="sam-wing-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#030712" floodOpacity="0.65" />
          </filter>

          <filter id="sam-rim-bloom" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Left wing assembly — pivoted directly behind Sam's left shoulder (x=470, y=268) */}
        <g filter="url(#sam-wing-shadow)" opacity="0.9">
          {/* Upper primary swept flight blade */}
          <path
            d="M472 260 C395 200, 265 118, 128 62 C188 128, 250 182, 318 228 L452 288 Z"
            fill="url(#sam-ti-light)"
            stroke="#E5E7EB"
            strokeWidth="0.9"
            strokeOpacity="0.6"
          />
          <path
            d="M468 264 C390 206, 262 126, 134 68"
            stroke="#F8FAFC"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Tier 2 mechanical feather */}
          <path
            d="M468 278 C380 232, 240 168, 96 128 C162 184, 238 228, 322 264 L454 304 Z"
            fill="url(#sam-ti-dark)"
            stroke="#94A3B8"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />
          <path
            d="M464 282 C376 238, 246 178, 112 138"
            stroke="#C41E3A"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.78"
          />

          {/* Tier 3 mechanical feather */}
          <path
            d="M466 296 C382 268, 252 232, 118 214 C194 260, 272 290, 356 312 L456 322 Z"
            fill="url(#sam-ti-light)"
            opacity="0.8"
            stroke="#7DD3FC"
            strokeWidth="0.7"
            strokeOpacity="0.45"
          />

          {/* Tier 4 secondary blade */}
          <path
            d="M464 316 C386 306, 278 292, 168 298 C236 334, 314 352, 396 352 L458 340 Z"
            fill="url(#sam-ti-dark)"
            opacity="0.84"
          />

          {/* Tier 5 inner covert plates */}
          <path
            d="M466 336 C406 346, 328 358, 248 380 C306 402, 376 404, 446 382 Z"
            fill="url(#sam-ti-dark)"
            opacity="0.74"
            stroke="#94A3B8"
            strokeWidth="0.6"
            strokeOpacity="0.35"
          />
          <path
            d="M464 358 C416 378, 358 402, 304 436 C352 444, 408 430, 456 398 Z"
            fill="#0F172A"
            opacity="0.68"
          />

          {/* Subtle panel rib lines */}
          <g stroke="#0F172A" strokeWidth="1" opacity="0.55">
            <path d="M402 250 L292 178" />
            <path d="M394 276 L262 216" />
            <path d="M388 302 L268 272" />
            <path d="M406 332 L310 340" />
          </g>
        </g>

        {/* Right wing assembly — mirrored behind Sam's right shoulder (x=530, y=268) */}
        <g filter="url(#sam-wing-shadow)" opacity="0.9" transform="translate(1000 0) scale(-1 1)">
          <path
            d="M472 260 C395 200, 265 118, 128 62 C188 128, 250 182, 318 228 L452 288 Z"
            fill="url(#sam-ti-light)"
            stroke="#E5E7EB"
            strokeWidth="0.9"
            strokeOpacity="0.6"
          />
          <path
            d="M468 264 C390 206, 262 126, 134 68"
            stroke="#F8FAFC"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.72"
          />

          <path
            d="M468 278 C380 232, 240 168, 96 128 C162 184, 238 228, 322 264 L454 304 Z"
            fill="url(#sam-ti-dark)"
            stroke="#94A3B8"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />
          <path
            d="M464 282 C376 238, 246 178, 112 138"
            stroke="#C41E3A"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.78"
          />

          <path
            d="M466 296 C382 268, 252 232, 118 214 C194 260, 272 290, 356 312 L456 322 Z"
            fill="url(#sam-ti-light)"
            opacity="0.8"
            stroke="#7DD3FC"
            strokeWidth="0.7"
            strokeOpacity="0.45"
          />

          <path
            d="M464 316 C386 306, 278 292, 168 298 C236 334, 314 352, 396 352 L458 340 Z"
            fill="url(#sam-ti-dark)"
            opacity="0.84"
          />

          <path
            d="M466 336 C406 346, 328 358, 248 380 C306 402, 376 404, 446 382 Z"
            fill="url(#sam-ti-dark)"
            opacity="0.74"
            stroke="#94A3B8"
            strokeWidth="0.6"
            strokeOpacity="0.35"
          />
          <path
            d="M464 358 C416 378, 358 402, 304 436 C352 444, 408 430, 456 398 Z"
            fill="#0F172A"
            opacity="0.68"
          />

          <g stroke="#0F172A" strokeWidth="1" opacity="0.55">
            <path d="M402 250 L292 178" />
            <path d="M394 276 L262 216" />
            <path d="M388 302 L268 272" />
            <path d="M406 332 L310 340" />
          </g>
        </g>

        {/* Restrained vibranium edge illumination along inner leading edges */}
        <g filter="url(#sam-rim-bloom)" opacity="0.68">
          <path d="M472 260 C395 200, 275 124, 178 82" stroke="url(#sam-ti-glow)" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M528 260 C605 200, 725 124, 822 82" stroke="url(#sam-ti-glow)" strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* Subtle aerodynamic slipstream trails (far gentler than before) */}
        <g opacity="0.65">
          <path
            d="M36 176 C190 156, 330 182, 482 224 C634 182, 774 156, 964 176"
            stroke="url(#sam-wind-streak)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className={`${styles.airflowStreak} ${styles.flowOne}`}
          />
          <path
            d="M84 316 C220 296, 358 310, 500 326 C642 310, 780 296, 916 316"
            stroke="url(#sam-wind-streak)"
            strokeWidth="1.1"
            strokeLinecap="round"
            className={`${styles.airflowStreak} ${styles.flowTwo}`}
          />
        </g>
      </svg>

      {/* Sparse high-altitude specks */}
      <div className={styles.particles}>
        <span className={styles.speck} />
        <span className={styles.speck} />
        <span className={styles.speck} />
      </div>
    </div>
  );
}
