"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { characters } from "../../../../data/characters";
import styles from "./Earth10005Expedition.module.css";

const CHAR_BY_ID = Object.fromEntries(characters.map((c) => [c.id, c]));

// Careful movie-poster V-formation tuned to each actual render.webp silhouette,
// aspect ratio, and pose (verified visually before placing).
const ENSEMBLE_LAYOUT = [
  {
    id: "beast",
    className: styles.posBeast,
    z: 1,
    enterY: 16,
    delay: 0.38,
    filter: "brightness(0.92) saturate(0.92) contrast(1.04)",
  },
  {
    id: "mystique",
    className: styles.posMystique,
    z: 1,
    enterY: 16,
    delay: 0.44,
    filter: "brightness(0.9) saturate(0.9) contrast(1.04)",
  },
  {
    id: "gambit",
    className: styles.posGambit,
    z: 2,
    enterY: 18,
    delay: 0.5,
    filter: "brightness(0.95) saturate(0.94) contrast(1.03)",
  },
  {
    id: "nightcrawler",
    className: styles.posNightcrawler,
    z: 2,
    enterY: 18,
    delay: 0.54,
    filter: "brightness(1.06) saturate(0.92) contrast(1.02)",
  },
  {
    id: "cyclops",
    className: styles.posCyclops,
    z: 3,
    enterY: 20,
    delay: 0.62,
    filter: "brightness(0.96) saturate(0.95) contrast(1.04)",
  },
  {
    id: "magneto",
    className: styles.posMagneto,
    z: 4,
    enterY: 20,
    delay: 0.66,
    filter: "brightness(0.95) saturate(0.92) contrast(1.05)",
  },
  {
    id: "professor-x",
    className: styles.posXavier,
    z: 5,
    enterY: 22,
    delay: 0.74,
    filter: "brightness(0.96) saturate(0.9) contrast(1.04)",
  },
  {
    id: "wolverine",
    className: styles.posWolverine,
    z: 8,
    enterY: 24,
    delay: 0.84,
    filter: "brightness(0.98) saturate(0.96) contrast(1.05)",
  },
];

// Subtle autumn leaf specks rendered in pure CSS (no WebGL overhead).
const AMBIENT_LEAVES = [
  { left: "12%", dur: "14s", delay: "-2s", size: 7, rot: "28deg" },
  { left: "28%", dur: "18s", delay: "-9s", size: 6, rot: "-18deg" },
  { left: "48%", dur: "16s", delay: "-5s", size: 8, rot: "42deg" },
  { left: "66%", dur: "19s", delay: "-12s", size: 6, rot: "-32deg" },
  { left: "82%", dur: "15s", delay: "-7s", size: 7, rot: "16deg" },
  { left: "93%", dur: "17s", delay: "-4s", size: 5, rot: "-24deg" },
];

export default function Earth10005Expedition({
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

  // Gentle pointer parallax on the courtyard photo (desktop only, respects reduced motion).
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

  // Staggered GSAP poster reveal (~1.45s total).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set("[data-e10005-copy], [data-e10005-char], [data-e10005-strip]", {
          opacity: 1,
          y: 0,
        });
        return;
      }

      gsap.fromTo(
        "[data-e10005-copy]",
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
          `[data-e10005-char="${slot.id}"]`,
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
        "[data-e10005-strip]",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power2.out", delay: 0.95 }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Subtle focus transition when selecting a character.
  useLayoutEffect(() => {
    if (!selectedId || reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-e10005-focus]",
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
      aria-label="Earth-10005 — The Mutant Legacy"
    >
      {/* Natural autumn daylight Xavier Institute backdrop */}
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
            alt="Xavier Institute for Gifted Youngsters in autumn daylight"
            fill
            priority
            sizes="100vw"
            className={styles.envImg}
          />
        </div>
        <div className={styles.localizedScrim} />
        <div className={styles.autumnAtmosphere} />

        {/* Very restrained drifting CSS autumn leaves */}
        {!reducedMotion && (
          <div className={styles.leafField}>
            {AMBIENT_LEAVES.map((leaf, i) => (
              <span
                key={i}
                className={styles.leaf}
                style={{
                  left: leaf.left,
                  width: `${leaf.size}px`,
                  height: `${leaf.size * 1.45}px`,
                  animationDuration: leaf.dur,
                  animationDelay: leaf.delay,
                  "--leaf-rot": leaf.rot,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main Layout */}
      <div className={styles.layout}>
        {/* ── ENSEMBLE VIEW ── */}
        {!selectedId && (
          <div className={styles.ensembleRow}>
            {/* Left Protected Editorial Column (~35–40%) */}
            <div className={styles.copyCol}>
              <div className={styles.regRow} data-e10005-copy>
                <span className={styles.regTick} aria-hidden="true" />
                <p className={`type-label ${styles.expeditionMeta}`}>
                  {config.designation}
                </p>
              </div>
              <p className={styles.realityMeta} data-e10005-copy>
                {config.realityLabel}
              </p>
              <span className={styles.goldRule} data-e10005-copy aria-hidden="true" />
              <h1 className={`type-chapter-heading ${styles.heading}`} data-e10005-copy>
                <span className={styles.headingTop}>{config.titleTop}</span>
                <span className={styles.headingMain}>{config.titleMain}</span>
              </h1>
              <p className={`type-narrative ${styles.subtitle}`} data-e10005-copy>
                {config.subtitle}
              </p>
              <p className={styles.locationMeta} data-e10005-copy>
                {config.location}
              </p>
              <p className={`type-body ${styles.narrative}`} data-e10005-copy>
                {config.narrative}
              </p>

              <div className={styles.primaryActions} data-e10005-copy>
                <button
                  type="button"
                  onClick={onReturnToOrbit}
                  className={`type-label ${styles.returnBtn}`}
                >
                  Return to Orbit
                </button>
              </div>
            </div>

            {/* Right Cinematic X-Men Ensemble (desktop & tablet) */}
            <div
              className={styles.ensembleStage}
              role="group"
              aria-label="X-Men character ensemble"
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
                    data-e10005-char={slot.id}
                    onClick={() => handleSelect(slot.id)}
                    onMouseEnter={() => setHoveredId(slot.id)}
                    onFocus={() => setHoveredId(slot.id)}
                    onBlur={() => setHoveredId(null)}
                    className={`${styles.charBtn} ${slot.className} ${
                      isHover ? styles.charBtnActive : ""
                    } ${isDimmed ? styles.charBtnDimmed : ""}`}
                    style={{
                      zIndex: isHover ? 20 : slot.z,
                      "--char-accent": meta?.accent || "#D3AF69",
                      "--char-filter": slot.filter,
                    }}
                    aria-label={`Select ${char.name}`}
                  >
                    <span className={styles.contactShadow} aria-hidden="true" />
                    <span className={styles.charImgWrap}>
                      <Image
                        src={char.images.render || char.images.profile}
                        alt={char.name}
                        fill
                        sizes="(max-width: 1024px) 24vw, 28vw"
                        className={styles.charImg}
                        priority={slot.id === "wolverine" || slot.id === "professor-x"}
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
              <p className={`type-label ${styles.focusEyebrow}`} data-e10005-focus>
                EARTH—10005 · XAVIER&apos;S INSTITUTE
              </p>
              <h2 className={`type-chapter-heading ${styles.focusName}`} data-e10005-focus>
                {activeChar.name}
              </h2>
              <p className={`type-narrative ${styles.focusRealName}`} data-e10005-focus>
                {activeChar.realName}
              </p>
              <p className={styles.focusAbility} data-e10005-focus>
                {activeMeta.ability}
              </p>
              <p className={`type-body ${styles.focusDesc}`} data-e10005-focus>
                {activeChar.description}
              </p>

              <div className={styles.focusActions} data-e10005-focus>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`type-label ${styles.primaryBtn}`}
                >
                  Back to X-Men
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

            <div className={styles.focusVisual} data-e10005-focus>
              <span className={styles.focusGroundShadow} aria-hidden="true" />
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
          aria-label="Select X-Men character"
          data-e10005-strip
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
                    {char.name === "Professor Xavier" ? "Xavier" : char.name}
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
