"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { characters } from "../../../../data/characters";
import styles from "./Earth828Expedition.module.css";

const CHAR_BY_ID = Object.fromEntries(characters.map((c) => [c.id, c]));

// Poster-style 4-character formation tuned to actual render.webp silhouettes:
// The Thing anchors rear-left, Human Torch soars upper-right, Mister Fantastic
// reaches dynamically center-front, and Invisible Woman balances front-right.
const ENSEMBLE_LAYOUT = [
  {
    id: "the-thing",
    className: styles.posThing,
    z: 1,
    enterY: 18,
    delay: 0.36,
    filter: "brightness(0.95) saturate(0.94) contrast(1.04)",
  },
  {
    id: "human-torch",
    className: styles.posTorch,
    z: 2,
    enterY: 16,
    delay: 0.46,
    filter: "brightness(1.02) saturate(1.04) contrast(1.03)",
  },
  {
    id: "mister-fantastic",
    className: styles.posReed,
    z: 5,
    enterY: 22,
    delay: 0.58,
    filter: "brightness(0.98) saturate(0.96) contrast(1.04)",
  },
  {
    id: "invisible-woman",
    className: styles.posSue,
    z: 6,
    enterY: 22,
    delay: 0.68,
    filter: "brightness(0.99) saturate(0.96) contrast(1.03)",
  },
];

export default function Earth828Expedition({
  config,
  reducedMotion = false,
  onReturnToOrbit,
}) {
  const rootRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const memberById = Object.fromEntries(
    (config.members || []).map((m) => [m.characterId, m])
  );

  const activeChar = selectedId ? CHAR_BY_ID[selectedId] : null;
  const activeMeta = selectedId ? memberById[selectedId] : null;

  // Escape key returns from focused character to ensemble first.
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

  // Subtle daylight city parallax (respects reduced motion).
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -9;
      const ny = (e.clientY / window.innerHeight - 0.5) * -5;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  // Staggered GSAP poster reveal (~1.4s total, matches Earth-10005 pacing).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set("[data-e828-copy], [data-e828-char], [data-e828-strip]", {
          opacity: 1,
          y: 0,
        });
        return;
      }

      gsap.fromTo(
        "[data-e828-copy]",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.12,
        }
      );

      ENSEMBLE_LAYOUT.forEach((slot) => {
        gsap.fromTo(
          `[data-e828-char="${slot.id}"]`,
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
        "[data-e828-strip]",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power2.out", delay: 0.88 }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Subtle focus reveal transition when selecting a character.
  useLayoutEffect(() => {
    if (!selectedId || reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-e828-focus]",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out" }
      );
    }, rootRef.current);
    return () => ctx.revert();
  }, [selectedId, reducedMotion]);

  const viewCharacterHref = (id) =>
    process.env.NODE_ENV === "development"
      ? `/characters?character=${encodeURIComponent(id)}`
      : "/characters";

  const handleSelect = (id) => {
    setHoveredId(null);
    setSelectedId(id);
  };

  return (
    <div
      ref={rootRef}
      className={styles.stage}
      role="region"
      aria-label="Earth-828 — A Fantastic Tomorrow"
    >
      {/* Natural daylight retro-futuristic New York & Baxter Building backdrop */}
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
            alt="Retro-futuristic New York skyline featuring the Baxter Building"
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
        {/* ── ENSEMBLE VIEW ── */}
        {!selectedId && (
          <div className={styles.ensembleRow}>
            {/* Left Editorial Column (~36%) */}
            <div className={styles.copyCol}>
              <div className={styles.regRow} data-e828-copy>
                <span className={styles.regTick} aria-hidden="true" />
                <p className={`type-label ${styles.expeditionMeta}`}>
                  {config.designation}
                </p>
              </div>
              <p className={styles.realityMeta} data-e828-copy>
                {config.realityLabel}
              </p>
              <span className={styles.orbitalRule} data-e828-copy aria-hidden="true" />
              <h1 className={`type-chapter-heading ${styles.heading}`} data-e828-copy>
                <span className={styles.headingTop}>{config.titleTop}</span>
                <span className={styles.headingMain}>{config.titleMain}</span>
              </h1>
              <p className={`type-narrative ${styles.subtitle}`} data-e828-copy>
                {config.subtitle}
              </p>
              <p className={`type-body ${styles.narrative}`} data-e828-copy>
                {config.narrative}
              </p>

              <div className={styles.primaryActions} data-e828-copy>
                <button
                  type="button"
                  onClick={onReturnToOrbit}
                  className={`type-label ${styles.returnBtn}`}
                >
                  Return to Orbit
                </button>
              </div>
            </div>

            {/* Right Cinematic Fantastic Four Ensemble */}
            <div
              className={styles.ensembleStage}
              role="group"
              aria-label="Fantastic Four character ensemble"
              onMouseLeave={() => setHoveredId(null)}
            >
              {ENSEMBLE_LAYOUT.map((slot) => {
                const char = CHAR_BY_ID[slot.id];
                const meta = memberById[slot.id];
                if (!char) return null;
                const isHover = hoveredId === slot.id;
                const isDimmed = hoveredId !== null && hoveredId !== slot.id;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    data-e828-char={slot.id}
                    onClick={() => handleSelect(slot.id)}
                    onMouseEnter={() => setHoveredId(slot.id)}
                    onFocus={() => setHoveredId(slot.id)}
                    onBlur={() => setHoveredId(null)}
                    className={`${styles.charBtn} ${slot.className} ${
                      isHover ? styles.charBtnActive : ""
                    } ${isDimmed ? styles.charBtnDimmed : ""}`}
                    style={{
                      zIndex: isHover ? 20 : slot.z,
                      "--char-accent": meta?.accent || "#72C5E8",
                      "--char-filter": slot.filter,
                    }}
                    aria-label={`Select ${char.name}`}
                  >
                    {slot.id !== "human-torch" && (
                      <span className={styles.contactShadow} aria-hidden="true" />
                    )}
                    <span className={styles.charImgWrap}>
                      <Image
                        src={char.images.render || char.images.profile}
                        alt={char.name}
                        fill
                        sizes="(max-width: 1024px) 38vw, 34vw"
                        className={styles.charImg}
                        priority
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
        {activeChar && activeMeta && (
          <div
            className={styles.focusRow}
            style={{ "--char-accent": activeMeta.accent }}
          >
            <div className={styles.focusCopy}>
              <p className={`type-label ${styles.focusEyebrow}`} data-e828-focus>
                EARTH—828 · BAXTER BUILDING · {activeMeta.code}
              </p>
              <h2 className={`type-chapter-heading ${styles.focusName}`} data-e828-focus>
                {activeChar.name}
              </h2>
              <p className={`type-narrative ${styles.focusRealName}`} data-e828-focus>
                {activeChar.realName}
              </p>
              <p className={styles.focusAbility} data-e828-focus>
                {activeMeta.ability}
              </p>
              <p className={`type-body ${styles.focusDesc}`} data-e828-focus>
                {activeChar.description}
              </p>

              <div className={styles.focusActions} data-e828-focus>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`type-label ${styles.primaryBtn}`}
                >
                  Back to Fantastic Four
                </button>
                <Link
                  href={viewCharacterHref(activeChar.id)}
                  className={`type-label ${styles.ghostBtn}`}
                >
                  View Character
                </Link>
                <button
                  type="button"
                  onClick={onReturnToOrbit}
                  className={`type-label ${styles.returnBtn}`}
                >
                  Return to Orbit
                </button>
              </div>
            </div>

            <div className={styles.focusVisual} data-e828-focus>
              {activeChar.id !== "human-torch" && (
                <span className={styles.focusGroundShadow} aria-hidden="true" />
              )}
              <div className={styles.focusRenderWrap}>
                <Image
                  src={activeChar.images.render || activeChar.images.profile}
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
          aria-label="Select Fantastic Four character"
          data-e828-strip
        >
          <div className={styles.selectorScroll}>
            {(config.members || []).map((member) => {
              const char = CHAR_BY_ID[member.characterId];
              if (!char) return null;
              const isSelected = selectedId === member.characterId;
              const isHover = hoveredId === member.characterId;

              return (
                <button
                  key={member.characterId}
                  type="button"
                  onClick={() => handleSelect(member.characterId)}
                  onMouseEnter={() => {
                    if (!selectedId) setHoveredId(member.characterId);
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
                      src={char.images.profile}
                      alt={char.name}
                      fill
                      sizes="48px"
                      className={styles.portraitImg}
                    />
                  </span>
                  <span className={`type-label ${styles.portraitName}`}>
                    {member.code} — {char.name}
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
