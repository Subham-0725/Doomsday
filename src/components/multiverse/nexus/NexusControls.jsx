"use client";

import { useState } from "react";
import CinematicScrollIndicator from "../shared/CinematicScrollIndicator";
import styles from "./MultiverseNexus.module.css";

export default function NexusControls({
  realities,
  visible,
  isCompact = false,
  reducedMotion = false,
  barRef,
  selectedId,
  hoveredId,
  disabled = false,
  onSelect,
  onHover,
  onReset,
  onExitNexus,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      ref={barRef}
      className={`${styles.controlsBar} ${visible ? styles.visible : ""}`}
      aria-hidden={!visible}
    >
      <p className={`type-label ${styles.barHint}`}>
        {isCompact
          ? "DRAG TO EXPLORE · TAP TO DISCOVER"
          : "Drag to explore · Select to discover"}
      </p>

      <CinematicScrollIndicator
        eyebrow="THE JOURNEY CONTINUES"
        destination="THE TVA"
        instruction="SCROLL TO DISCOVER"
        accentColor="#C6AC7C"
        glowColor="rgba(198, 172, 124, 0.36)"
        targetId="tva"
        visible={visible}
        reducedMotion={reducedMotion}
        className={styles.nexusScrollIndicator}
      />

      <div className={styles.barActions}>
        <div className={styles.selectorWrap}>
          <button
            type="button"
            disabled={disabled || !visible}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((o) => !o)}
            className={`type-label ${styles.utilityBtn}`}
          >
            Select Reality {menuOpen ? "−" : "+"}
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Select a reality"
              className={styles.selectorMenu}
            >
              {realities.map((r) => {
                const isActive = selectedId === r.id;
                const isHover = hoveredId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelect(r.id);
                    }}
                    onMouseEnter={() => onHover(r.id)}
                    onMouseLeave={() => onHover(null)}
                    onFocus={() => onHover(r.id)}
                    onBlur={() => onHover(null)}
                    className={`type-label ${styles.menuItem} ${
                      isActive ? styles.realityBtnActive : ""
                    } ${isHover ? styles.realityBtnHover : ""}`}
                    style={{ "--btn-accent": r.accent }}
                  >
                    <span className={styles.realityDot} aria-hidden="true" />
                    <span>{r.designation}</span>
                    <span className={styles.menuItemSub}>{r.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={disabled || !visible}
          onClick={onReset}
          className={`type-label ${styles.utilityBtn}`}
        >
          Reset View
        </button>

        <button
          type="button"
          disabled={disabled || !visible}
          onClick={onExitNexus}
          className={`type-label ${styles.utilityBtn}`}
        >
          Return to Journey
        </button>
      </div>
    </div>
  );
}
