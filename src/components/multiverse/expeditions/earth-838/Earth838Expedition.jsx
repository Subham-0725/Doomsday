"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  EARTH_838_CHARACTERS,
  EARTH_838_CHARACTER_BY_ID,
} from "../../../../data/multiverse/earth838Characters";
import styles from "./Earth838Expedition.module.css";

// Layered Illuminati council formation tuned to each actual Earth-838 render.webp silhouette:
// Rear row: Black Bolt (left), Mister Fantastic (center), Baron Mordo (right).
// Airborne upper-right: Captain Marvel.
// Foreground: Captain Carter (center-left, shield visible) & Professor Xavier (center wheelchair).
const COUNCIL_LAYOUT = [
  {
    id: "black-bolt",
    className: styles.posBlackBolt,
    z: 2,
    enterY: 16,
    delay: 0.4,
    grounded: true,
    filter: "brightness(0.95) saturate(0.92) contrast(1.05)",
  },
  {
    id: "mister-fantastic",
    className: styles.posReed,
    z: 2,
    enterY: 16,
    delay: 0.46,
    grounded: true,
    filter: "brightness(0.94) saturate(0.9) contrast(1.04)",
  },
  {
    id: "baron-mordo",
    className: styles.posMordo,
    z: 2,
    enterY: 16,
    delay: 0.5,
    grounded: true,
    filter: "brightness(0.96) saturate(0.92) contrast(1.04)",
  },
  {
    id: "captain-marvel",
    className: styles.posMarvel,
    z: 3,
    enterY: 18,
    delay: 0.58,
    grounded: false,
    filter: "brightness(0.98) saturate(0.94) contrast(1.05)",
  },
  {
    id: "captain-carter",
    className: styles.posCarter,
    z: 4,
    enterY: 20,
    delay: 0.66,
    grounded: true,
    filter: "brightness(0.97) saturate(0.95) contrast(1.05)",
  },
  {
    id: "professor-xavier",
    className: styles.posXavier,
    z: 6,
    enterY: 22,
    delay: 0.76,
    grounded: true,
    filter: "brightness(0.96) saturate(0.92) contrast(1.04)",
  },
];

export default function Earth838Expedition({
  config,
  reducedMotion = false,
  onReturnToOrbit,
}) {
  const rootRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const activeChar = selectedId ? EARTH_838_CHARACTER_BY_ID[selectedId] : null;

  // Escape key restores the complete council ensemble before exiting further.
  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setSelectedId(null);
        setHoveredId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

  // Subtle architectural parallax on the headquarters plaza (respects reduced motion).
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -8;
      const ny = (e.clientY / window.innerHeight - 0.5) * -5;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  // Restrained architectural GSAP entrance (~1.45s total).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set("[data-e838-copy], [data-e838-rule], [data-e838-char], [data-e838-strip]", {
          opacity: 1,
          y: 0,
          scaleX: 1,
        });
        return;
      }

      gsap.fromTo(
        "[data-e838-rule]",
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.72, ease: "power3.out", delay: 0.16 }
      );

      gsap.fromTo(
        "[data-e838-copy]",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.1,
        }
      );

      COUNCIL_LAYOUT.forEach((slot) => {
        gsap.fromTo(
          `[data-e838-char="${slot.id}"]`,
          { opacity: 0, y: slot.enterY },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            delay: slot.delay,
          }
        );
      });

      gsap.fromTo(
        "[data-e838-strip]",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power2.out", delay: 0.92 }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Smooth editorial reveal on character selection.
  useLayoutEffect(() => {
    if (!selectedId || reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-e838-focus]",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out" }
      );
    }, rootRef.current);
    return () => ctx.revert();
  }, [selectedId, reducedMotion]);

  const handleSelect = (id) => {
    setHoveredId(null);
    setSelectedId(id);
  };

  return (
    <div
      ref={rootRef}
      className={styles.stage}
      role="region"
      aria-label="Earth-838 — The Alternate Order"
    >
      {/* Natural marble & gold Illuminati Headquarters plaza backdrop */}
      <div className={styles.backdrop} aria-hidden="true">
        <div
          className={styles.envWrap}
          style={{
            transform: reducedMotion
              ? "none"
              : `translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0) scale(1.03)`,
          }}
        >
          <Image
            src={config.environmentImage}
            alt="Illuminati Headquarters marble exterior plaza on Earth-838"
            fill
            priority
            sizes="100vw"
            className={styles.envImg}
          />
        </div>
        <div className={styles.localizedScrim} />
      </div>

      {/* Protected layout regions */}
      <div className={styles.layout}>
        {/* ── COUNCIL ENSEMBLE VIEW ── */}
        {!selectedId && (
          <div className={styles.ensembleRow}>
            {/* Left Editorial Column (~36%) */}
            <div className={styles.copyCol}>
              <div className={styles.regRow} data-e838-copy>
                <span className={styles.regTick} aria-hidden="true" />
                <p className={`type-label ${styles.expeditionMeta}`}>
                  {config.designation}
                </p>
              </div>
              <p className={styles.realityMeta} data-e838-copy>
                {config.realityLabel}
              </p>
              <span className={styles.goldRule} data-e838-rule aria-hidden="true" />
              <h1 className={`type-chapter-heading ${styles.heading}`} data-e838-copy>
                <span className={styles.headingTop}>{config.titleTop}</span>
                <span className={styles.headingMain}>{config.titleMain}</span>
              </h1>
              <p className={`type-narrative ${styles.subtitle}`} data-e838-copy>
                {config.subtitle}
              </p>
              <p className={styles.locationMeta} data-e838-copy>
                {config.location}
              </p>
              <p className={`type-body ${styles.narrative}`} data-e838-copy>
                {config.narrative}
              </p>

              <div className={styles.primaryActions} data-e838-copy>
                <button
                  type="button"
                  onClick={onReturnToOrbit}
                  className={`type-label ${styles.returnBtn}`}
                >
                  Return to Orbit
                </button>
              </div>
            </div>

            {/* Right Illuminati Council Ensemble */}
            <div
              className={styles.ensembleStage}
              role="group"
              aria-label="Illuminati council ensemble"
              onMouseLeave={() => setHoveredId(null)}
            >
              {COUNCIL_LAYOUT.map((slot) => {
                const char = EARTH_838_CHARACTER_BY_ID[slot.id];
                if (!char) return null;
                const isHover = hoveredId === slot.id;
                const isDimmed = hoveredId !== null && hoveredId !== slot.id;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    data-e838-char={slot.id}
                    onClick={() => handleSelect(slot.id)}
                    onMouseEnter={() => setHoveredId(slot.id)}
                    onFocus={() => setHoveredId(slot.id)}
                    onBlur={() => setHoveredId(null)}
                    className={`${styles.charBtn} ${slot.className} ${
                      isHover ? styles.charBtnActive : ""
                    } ${isDimmed ? styles.charBtnDimmed : ""}`}
                    style={{
                      zIndex: isHover ? 20 : slot.z,
                      "--char-accent": char.accent,
                      "--char-filter": slot.filter,
                    }}
                    aria-label={`Select ${char.name}`}
                  >
                    {slot.grounded && (
                      <span className={styles.contactShadow} aria-hidden="true" />
                    )}
                    <span className={styles.charImgWrap}>
                      <Image
                        src={char.render}
                        alt={char.name}
                        fill
                        sizes="(max-width: 1024px) 28vw, 26vw"
                        className={styles.charImg}
                        priority={
                          slot.id === "professor-xavier" ||
                          slot.id === "captain-carter"
                        }
                      />
                    </span>
                    <span className={styles.hoverTag} aria-hidden="true">
                      <span className={styles.hoverName}>{char.name}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── FOCUSED CHARACTER PRESENTATION ── */}
        {activeChar && (
          <div
            className={styles.focusRow}
            style={{ "--char-accent": activeChar.accent }}
          >
            <div className={styles.focusCopy}>
              <p className={`type-label ${styles.focusEyebrow}`} data-e838-focus>
                EARTH—838 · {activeChar.faction.toUpperCase()} · {activeChar.code}
              </p>
              <h2 className={`type-chapter-heading ${styles.focusName}`} data-e838-focus>
                {activeChar.name}
              </h2>
              <p className={`type-narrative ${styles.focusRealName}`} data-e838-focus>
                {activeChar.realName}
              </p>
              <p className={styles.focusActor} data-e838-focus>
                Portrayed by {activeChar.portrayedBy}
              </p>
              <p className={`type-body ${styles.focusDesc}`} data-e838-focus>
                {activeChar.description}
              </p>

              <ul className={styles.abilityList} data-e838-focus aria-label="Primary abilities">
                {activeChar.abilities.map((ab) => (
                  <li key={ab} className={styles.abilityItem}>
                    <span className={styles.abilityDot} aria-hidden="true" />
                    <span>{ab}</span>
                  </li>
                ))}
              </ul>

              <div className={styles.focusActions} data-e838-focus>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`type-label ${styles.primaryBtn}`}
                >
                  Back to Illuminati
                </button>
                <button
                  type="button"
                  onClick={onReturnToOrbit}
                  className={`type-label ${styles.returnBtn}`}
                >
                  Return to Orbit
                </button>
              </div>
            </div>

            <div className={styles.focusVisual} data-e838-focus>
              {activeChar.id !== "captain-marvel" && (
                <span className={styles.focusGroundShadow} aria-hidden="true" />
              )}
              <div className={styles.focusRenderWrap}>
                <Image
                  src={activeChar.render}
                  alt={activeChar.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 84vw, 44vw"
                  className={styles.focusRender}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── COMPACT BOTTOM CIRCULAR PORTRAIT SELECTOR ── */}
        <nav
          className={styles.selectorBar}
          aria-label="Select Illuminati council member"
          data-e838-strip
        >
          <div className={styles.selectorScroll}>
            {EARTH_838_CHARACTERS.map((char) => {
              const isSelected = selectedId === char.id;
              const isHover = hoveredId === char.id;

              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleSelect(char.id)}
                  onMouseEnter={() => {
                    if (!selectedId) setHoveredId(char.id);
                  }}
                  onMouseLeave={() => {
                    if (!selectedId) setHoveredId(null);
                  }}
                  aria-pressed={isSelected}
                  className={`${styles.portraitItem} ${
                    isSelected ? styles.portraitActive : ""
                  } ${isHover && !isSelected ? styles.portraitHover : ""}`}
                >
                  <span className={styles.portraitRing}>
                    <Image
                      src={char.portrait}
                      alt={char.name}
                      fill
                      sizes="48px"
                      className={styles.portraitImg}
                      style={{ objectPosition: char.portraitPos }}
                    />
                  </span>
                  <span className={`type-label ${styles.portraitName}`}>
                    {char.code} — {char.name === "Professor Xavier" ? "Xavier" : char.name === "Mister Fantastic" ? "Reed" : char.name}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
