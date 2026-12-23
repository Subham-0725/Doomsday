"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { characters } from "../../../data/characters";
import styles from "./MultiverseNexus.module.css";

const CHAR_BY_ID = Object.fromEntries(characters.map((c) => [c.id, c]));

export default function RealityOverview({
  reality,
  visible,
  isApproaching,
  onReturn,
  onSkipApproach,
  onEnterReality,
}) {
  const returnBtnRef = useRef(null);

  useEffect(() => {
    if (visible && returnBtnRef.current) {
      returnBtnRef.current.focus({ preventScroll: true });
    }
  }, [visible, reality?.id]);

  if (!reality) return null;

  const associatedCharacters = (reality.characterIds || [])
    .map((id) => CHAR_BY_ID[id])
    .filter(Boolean);

  return (
    <div
      className={`${styles.overview} ${visible ? styles.visible : ""}`}
      role="region"
      aria-label={`${reality.designation} — ${reality.name}`}
      style={{ "--reality-accent": reality.accent }}
    >
      <div className={styles.overviewEditorial}>
        <p className={`type-label ${styles.overviewDesignation}`}>
          Reality Identified / {reality.code || reality.designation}
        </p>
        <h2 className={`type-royal-title ${styles.overviewName}`}>
          {reality.name}
        </h2>
        <p className={`type-narrative ${styles.overviewTitle}`}>
          {reality.narrativeTitle}
        </p>
        <p className={`type-body ${styles.overviewDesc}`}>
          {reality.description}
        </p>

        {associatedCharacters.length > 0 && (
          <div className={styles.rosterBlock}>
            <p className={`type-label ${styles.rosterLabel}`}>Inhabitants</p>
            <ul className={styles.rosterList}>
              {associatedCharacters.map((char) => (
                <li key={char.id} className={styles.rosterItem}>
                  <div className={styles.avatarWrap}>
                    <Image
                      src={char.images.profile}
                      alt={char.name}
                      width={48}
                      height={48}
                      className={styles.avatarImg}
                    />
                  </div>
                  <span className={`type-body ${styles.avatarName}`}>
                    {char.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.overviewActions}>
          {!isApproaching && reality.hasExpedition && (
            <button
              type="button"
              onClick={() => onEnterReality?.(reality.id)}
              className={`type-label ${styles.enterRealityBtn}`}
            >
              Enter Reality
            </button>
          )}
          <button
            ref={returnBtnRef}
            type="button"
            onClick={isApproaching ? onSkipApproach : onReturn}
            className={`type-label ${styles.returnBtn}`}
          >
            {isApproaching ? "Skip Jump" : "Return to Nexus"}
          </button>
          {!isApproaching && (
            <span className={`type-label ${styles.inspectHint}`}>
              Drag to inspect
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
