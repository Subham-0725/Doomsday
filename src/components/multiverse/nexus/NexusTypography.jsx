"use client";

import styles from "./MultiverseNexus.module.css";

export default function NexusTypography({ visible, dimmed = false, headerRef }) {
  return (
    <div
      ref={headerRef}
      className={`${styles.nexusHeader} ${visible ? styles.visible : ""} ${
        dimmed ? styles.headerDimmed : ""
      }`}
      aria-hidden={!visible}
    >
      <p className={`type-label ${styles.eyebrow}`}>
        Chapter II — The Multiversal Atlas
      </p>
      <h2 className={`type-royal-title ${styles.heading}`}>
        <span>THE MULTIVERSE</span>{" "}
        <span className={styles.headingGold}>NEXUS</span>
      </h2>
      <p className={`type-narrative ${styles.subtitle}`}>
        Every reality holds a different story.
      </p>
    </div>
  );
}
