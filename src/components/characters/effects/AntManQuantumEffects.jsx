import styles from "./AntManQuantumEffects.module.css";

export default function AntManQuantumEffects({ renderSrc }) {
  return (
    <div
      aria-hidden="true"
      data-ink
      data-depth="11"
      className={styles.wrapper}
    >
      {/* Quantum crimson, cyan & subtle violet atmospheric depth */}
      <div className={styles.quantumWash} />

      {/* Progressively shrinking translucent scale echoes trailing Ant-Man's leap */}
      {renderSrc && (
        <div className={styles.echoField}>
          {/* Echo 3 — smallest (24%), most fragmented */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={renderSrc}
            alt=""
            className={`${styles.echo} ${styles.echoSmall}`}
            draggable={false}
          />
          {/* Echo 2 — mid (45%) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={renderSrc}
            alt=""
            className={`${styles.echo} ${styles.echoMid}`}
            draggable={false}
          />
          {/* Echo 1 — primary trailing echo (72%) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={renderSrc}
            alt=""
            className={`${styles.echo} ${styles.echoLarge}`}
            draggable={false}
          />
        </div>
      )}

      {/* Pym Particle trails, dimensional fractures, and molecular fragmentation */}
      <svg
        viewBox="0 0 960 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.canvas}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="ant-particle-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Tapered crimson Pym Particle trajectory */}
          <linearGradient id="ant-pym-trail" x1="150" y1="150" x2="660" y2="520" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.15" />
            <stop offset="28%" stopColor="#FF3535" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#B91C1C" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="ant-cyan-rift" x1="180" y1="220" x2="740" y2="560" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="40%" stopColor="#22D3EE" stopOpacity="0.72" />
            <stop offset="76%" stopColor="#6D28D9" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle embedded microscopic hexagonal lattice accents (restrained, non-HUD) */}
        <g stroke="#22D3EE" strokeWidth="0.9" opacity="0.2">
          <polygon points="210,190 236,175 262,190 262,220 236,235 210,220" />
          <polygon points="262,220 288,205 314,220 314,250 288,265 262,250" />
          <polygon points="620,164 644,150 668,164 668,192 644,206 620,192" stroke="#FF3535" />
          <polygon points="344,442 366,430 388,442 388,468 366,480 344,468" />
        </g>

        {/* Curved Pym Particle trails connecting the shrinking echoes to Ant-Man */}
        <g filter="url(#ant-particle-glow)" opacity="0.88">
          <path
            d="M174 202 C256 266, 336 286, 434 358 C516 418, 566 446, 650 472"
            stroke="url(#ant-pym-trail)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M196 174 C290 226, 386 244, 496 312 C568 358, 616 392, 690 426"
            stroke="url(#ant-pym-trail)"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M158 242 C248 314, 342 344, 464 416 C546 464, 594 494, 658 518"
            stroke="url(#ant-cyan-rift)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.74"
          />
        </g>

        {/* Restrained dimensional fracture lines along the scale-shift path */}
        <g opacity="0.68">
          <path d="M166 238 L226 196 L252 212" stroke="#22D3EE" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M294 316 L346 276 L378 292" stroke="#FF3535" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M402 252 L448 214 L496 226" stroke="#BFC5CE" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M430 432 L486 398 L518 418" stroke="#22D3EE" strokeWidth="1.1" strokeLinecap="round" />
        </g>

        {/* Controlled molecular fragmentation shards concentrated near the smaller echoes */}
        <g fill="#FF3535" opacity="0.82">
          <polygon points="154,182 168,176 164,192" />
          <polygon points="194,226 208,218 202,234 190,232" />
          <polygon points="236,162 248,154 252,168" />
          <polygon points="276,264 294,256 288,274" />
          <polygon points="326,214 340,208 336,226 322,222" />
          <polygon points="374,312 390,302 384,322" />
          <polygon points="418,382 432,374 428,390" />
          <polygon points="304,358 318,352 312,368" />
        </g>
        <g fill="#B91C1C" opacity="0.72">
          <polygon points="138,216 150,210 146,224" />
          <polygon points="258,298 272,290 268,308" />
          <polygon points="354,344 370,336 364,354" />
          <polygon points="454,284 468,276 464,292" />
          <polygon points="496,436 510,430 504,446" />
        </g>
        <g fill="#22D3EE" opacity="0.74">
          <circle cx="176" cy="196" r="2.1" />
          <circle cx="224" cy="242" r="1.5" />
          <circle cx="288" cy="222" r="1.8" />
          <circle cx="348" cy="296" r="1.6" />
          <circle cx="426" cy="348" r="1.4" />
          <circle cx="516" cy="396" r="1.5" />
        </g>
        <g fill="#BFC5CE" opacity="0.62">
          <circle cx="206" cy="176" r="1.3" />
          <circle cx="316" cy="248" r="1.4" />
          <circle cx="394" cy="284" r="1.2" />
          <circle cx="478" cy="352" r="1.5" />
        </g>
      </svg>

      {/* Sparse slow-drifting microscopic particles */}
      <div className={styles.particles}>
        <span className={styles.redParticle} />
        <span className={styles.redParticle} />
        <span className={styles.cyanParticle} />
        <span className={styles.cyanParticle} />
      </div>
    </div>
  );
}
