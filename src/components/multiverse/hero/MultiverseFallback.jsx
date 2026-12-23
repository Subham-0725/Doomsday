"use client";

import styles from "./MultiverseHero.module.css";

export default function MultiverseFallback() {
  return (
    <div className={styles.fallback} aria-hidden="true">
      <div className={styles.fallbackStars} />
      <div className={styles.fallbackPlanet} />
      <div className={styles.fallbackHorizon} />
    </div>
  );
}
