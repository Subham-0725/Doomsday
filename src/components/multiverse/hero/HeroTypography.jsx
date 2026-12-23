"use client";

import styles from "./MultiverseHero.module.css";

export default function HeroTypography({
  heroCopyRef,
  stageThreeRef,
  stageFourRef,
  stageFiveRef,
  scrollHintRef,
}) {
  return (
    <>
      <div className={styles.overlayVignette} aria-hidden="true" />

      {/* Stage 01 — Opening hero typography */}
      <div ref={heroCopyRef} className={styles.heroCopy}>
        <p data-mv-enter className={`type-label ${styles.eyebrow}`}>
          The Multiversal Atlas
        </p>
        <h1 className={`type-royal-title ${styles.heading}`}>
          <span data-mv-enter className={styles.headingLine}>
            BEYOND
          </span>
          <span data-mv-enter className={`${styles.headingLine} ${styles.headingGold}`}>
            REALITY
          </span>
        </h1>
        <p data-mv-enter className={`type-narrative ${styles.subtitle}`}>
          One existence. Infinite possibilities.
        </p>
      </div>

      {/* Stage 03 — Alternate Earth reveal */}
      <div ref={stageThreeRef} className={styles.stageCopy} aria-hidden="true">
        <p className={`type-label ${styles.stageEyebrow}`}>Infinite Realities</p>
        <p className={`type-narrative ${styles.stageLine}`}>
          Every possibility. Every existence.
        </p>
      </div>

      {/* Stage 04 — Timeline formation */}
      <div ref={stageFourRef} className={styles.stageCopy} aria-hidden="true">
        <p className={`type-label ${styles.stageEyebrow}`}>The Fabric of Reality</p>
        <p className={`type-narrative ${styles.stageLine}`}>
          Countless worlds. Interwoven destinies.
        </p>
      </div>

      {/* Stage 05 — Final gateway */}
      <div ref={stageFiveRef} className={styles.stageCopy} aria-hidden="true">
        <p className={`type-label ${styles.stageEyebrow}`}>Beyond the Known</p>
        <p className={`type-narrative ${styles.stageLine}`}>
          Reality is only the beginning.
        </p>
      </div>

      {/* Minimal scroll indicator */}
      <div ref={scrollHintRef} data-mv-enter className={styles.scrollIndicator}>
        <span className={`type-label ${styles.scrollText}`}>Scroll to Transcend</span>
        <span className={styles.scrollLine} aria-hidden="true" />
      </div>
    </>
  );
}
