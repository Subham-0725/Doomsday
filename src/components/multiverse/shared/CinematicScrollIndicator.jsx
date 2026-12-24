"use client";

import styles from "./CinematicScrollIndicator.module.css";

/**
 * Reusable destination-specific cinematic scroll indicator for Multiverse chapters.
 * Supports smooth click/tap/keyboard navigation via the existing Lenis instance while
 * keeping normal downward scrolling as the primary progression mechanism.
 */
export default function CinematicScrollIndicator({
  eyebrow,
  destination,
  instruction = "SCROLL TO DISCOVER",
  accentColor = "#C6AC7C",
  glowColor = "rgba(198, 172, 124, 0.35)",
  targetId,
  visible = true,
  reducedMotion = false,
  className = "",
}) {
  const handleActivate = () => {
    if (!targetId || typeof document === "undefined") return;
    const target = document.getElementById(targetId);
    if (!target) return;

    const lenis = typeof window !== "undefined" ? window.__lenis : null;
    if (lenis && !reducedMotion) {
      lenis.scrollTo(target, { duration: 1.05 });
    } else {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <div
      className={`${styles.root} ${visible ? styles.visible : styles.hidden} ${
        reducedMotion ? styles.reduced : ""
      } ${className}`}
      style={{
        "--csi-accent": accentColor,
        "--csi-glow": glowColor,
      }}
      aria-hidden={!visible}
    >
      <button
        type="button"
        onClick={handleActivate}
        tabIndex={visible ? 0 : -1}
        aria-label={`Scroll to ${destination}`}
        className={styles.trigger}
      >
        <span className={`type-label ${styles.eyebrow}`}>{eyebrow}</span>
        <span className={`type-royal-title ${styles.destination}`}>{destination}</span>
        <span className={`type-label ${styles.instruction}`}>{instruction}</span>
        <span className={styles.chevronWrap} aria-hidden="true">
          <svg
            width="18"
            height="10"
            viewBox="0 0 18 10"
            fill="none"
            className={styles.chevron}
          >
            <path
              d="M1.5 1.5L9 8.5L16.5 1.5"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
    </div>
  );
}
