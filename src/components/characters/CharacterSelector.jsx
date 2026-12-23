"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./CharacterSelector.module.css";

function formatIndex(index) {
  return String(index + 1).padStart(2, "0");
}

function isEditableTarget(target) {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function CharacterSelector({
  characters,
  selectedId,
  onSelect,
  accentColor = "#C6AC7C",
  secondaryColor = "#C6AC7C",
  mysteryNextId = null,
  mysteryNextVariant = "deadpool",
  onPrevHoverChange,
  onNextHoverChange,
  onCounterHoverChange,
  onRosterOpenChange,
}) {
  const [rosterOpen, setRosterOpen] = useState(false);
  const rosterTriggerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closingRef = useRef(false);

  const currentIndex = Math.max(
    0,
    characters.findIndex((character) => character.id === selectedId)
  );
  const total = characters.length;
  const previousCharacter = currentIndex > 0 ? characters[currentIndex - 1] : null;
  const nextCharacter =
    currentIndex < total - 1 ? characters[currentIndex + 1] : null;
  const isNextMystery = Boolean(nextCharacter && mysteryNextId === nextCharacter.id);

  const openRoster = useCallback(() => {
    setRosterOpen(true);
    onRosterOpenChange?.(true);
  }, [onRosterOpenChange]);

  const closeRoster = useCallback(() => {
    if (!rosterOpen || closingRef.current) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishClose = () => {
      closingRef.current = false;
      setRosterOpen(false);
      onRosterOpenChange?.(false);
      window.requestAnimationFrame(() => {
        rosterTriggerRef.current?.focus();
      });
    };

    if (reducedMotion || !overlayRef.current || !panelRef.current) {
      finishClose();
      return;
    }

    closingRef.current = true;
    const tl = gsap.timeline({ onComplete: finishClose });
    tl.to(
      panelRef.current,
      { opacity: 0, y: 14, scale: 0.985, duration: 0.2, ease: "power2.in" },
      0
    ).to(
      overlayRef.current,
      { opacity: 0, duration: 0.22, ease: "power2.in" },
      0
    );
  }, [rosterOpen, onRosterOpenChange]);

  // Animate roster overlay entrance and manage initial focus when opened.
  useLayoutEffect(() => {
    if (!rosterOpen) return;
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) return;

    closeButtonRef.current?.focus();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlay,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: "power2.out" }
      );
      gsap.fromTo(
        panel,
        { opacity: 0, y: 18, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-roster-card]",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.035,
          ease: "power3.out",
          delay: 0.06,
        }
      );
    }, overlay);

    return () => ctx.revert();
  }, [rosterOpen]);

  // Temporarily lock background document scroll while roster overlay is open.
  useEffect(() => {
    if (!rosterOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [rosterOpen]);

  // Keyboard navigation: ArrowLeft / ArrowRight when overlay is closed, Escape to close.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && rosterOpen) {
        event.preventDefault();
        closeRoster();
        return;
      }

      if (rosterOpen || isEditableTarget(event.target)) return;

      if (event.key === "ArrowLeft" && previousCharacter) {
        event.preventDefault();
        onSelect(previousCharacter.id);
      } else if (event.key === "ArrowRight" && nextCharacter) {
        event.preventDefault();
        onSelect(nextCharacter.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rosterOpen, previousCharacter, nextCharacter, onSelect, closeRoster]);

  const handleRosterSelect = (characterId) => {
    if (characterId !== selectedId) {
      onSelect(characterId, { bypassHijack: true });
    }
    closeRoster();
  };

  return (
    <div
      className={styles.navLayer}
      style={{
        "--selector-accent": accentColor,
        "--selector-secondary": secondaryColor,
      }}
    >
      {/* Integrated side navigation controls (desktop & tablet) */}
      <nav aria-label="Adjacent character navigation" className={styles.sideNav}>
        {previousCharacter ? (
          <button
            type="button"
            onClick={() => onSelect(previousCharacter.id)}
            onMouseEnter={() => onPrevHoverChange?.(true)}
            onMouseLeave={() => onPrevHoverChange?.(false)}
            onFocus={() => onPrevHoverChange?.(true)}
            onBlur={() => onPrevHoverChange?.(false)}
            aria-label={`Previous character: ${previousCharacter.name}`}
            className={`${styles.sideButton} ${styles.prevButton}`}
            style={{
              "--preview-accent": previousCharacter.theme?.primary || "#C6AC7C",
            }}
          >
            <span className={styles.controlCluster}>
              <span className={styles.avatarFrame} key={`prev-${previousCharacter.id}`}>
                <Image
                  src={previousCharacter.images.profile}
                  alt=""
                  fill
                  sizes="56px"
                  className={styles.avatar}
                />
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
                className={`${styles.chevron} ${styles.chevronLeft}`}
              >
                <path
                  d="M15 5L8 12L15 19"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className={styles.previewLabel}>{previousCharacter.name}</span>
          </button>
        ) : (
          <span className={styles.sideSpacer} aria-hidden="true" />
        )}

        {nextCharacter ? (
          <button
            type="button"
            onClick={() => onSelect(nextCharacter.id)}
            onMouseEnter={() => onNextHoverChange?.(true)}
            onMouseLeave={() => onNextHoverChange?.(false)}
            onFocus={() => onNextHoverChange?.(true)}
            onBlur={() => onNextHoverChange?.(false)}
            aria-label={isNextMystery ? "Next character: Unknown" : `Next character: ${nextCharacter.name}`}
            className={`${styles.sideButton} ${styles.nextButton} ${isNextMystery ? styles.mysteryButton : ""}`}
            style={{
              "--preview-accent": isNextMystery
                ? "#94A3B8"
                : nextCharacter.theme?.primary || "#C6AC7C",
            }}
          >
            <span className={styles.controlCluster}>
              {isNextMystery ? (
                mysteryNextVariant === "xmen" ? (
                  <span className={styles.xmenSignalFrame} key="next-xmen-signal" aria-hidden="true">
                    <svg viewBox="0 0 40 40" fill="none" className={styles.xmenSignalIcon}>
                      <circle cx="20" cy="20" r="18" stroke="#DC2626" strokeWidth="1.5" />
                      <path d="M11 11 L29 29 M29 11 L11 29" stroke="#F2EEE4" strokeWidth="3.2" strokeLinecap="square" />
                      <path d="M11 11 L29 29 M29 11 L11 29" stroke="#DC2626" strokeWidth="1.2" strokeLinecap="square" />
                    </svg>
                  </span>
                ) : (
                  <span className={styles.mysteryFrame} key="next-mystery" aria-hidden="true">
                    ?
                  </span>
                )
              ) : (
                <span className={styles.avatarFrame} key={`next-${nextCharacter.id}`}>
                  <Image
                    src={nextCharacter.images.profile}
                    alt=""
                    fill
                    sizes="56px"
                    className={styles.avatar}
                  />
                </span>
              )}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
                className={`${styles.chevron} ${styles.chevronRight}`}
              >
                <path
                  d="M9 5L16 12L9 19"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className={styles.previewLabel}>
              {isNextMystery
                ? mysteryNextVariant === "xmen"
                  ? "Signal Found"
                  : "???"
                : nextCharacter.name}
            </span>
          </button>
        ) : (
          <span className={styles.sideSpacer} aria-hidden="true" />
        )}
      </nav>

      {/* Compact bottom-center indicator & roster trigger (desktop & tablet) */}
      <div className={styles.bottomIndicator}>
        <span
          className={styles.counter}
          aria-live="polite"
          tabIndex={0}
          onMouseEnter={() => onCounterHoverChange?.(true)}
          onMouseLeave={() => onCounterHoverChange?.(false)}
          onFocus={() => onCounterHoverChange?.(true)}
          onBlur={() => onCounterHoverChange?.(false)}
        >
          <strong>{formatIndex(currentIndex)}</strong>
          <span className={styles.slash}>/</span>
          <span>{String(total).padStart(2, "0")}</span>
        </span>
        <span className={styles.dot} aria-hidden="true" />
        <button
          ref={rosterTriggerRef}
          type="button"
          onClick={openRoster}
          aria-haspopup="dialog"
          aria-expanded={rosterOpen}
          aria-label="Open character roster"
          className={styles.rosterButton}
        >
          View all characters
        </button>
      </div>

      {/* Compact mobile navigation row (< 640px) */}
      <nav aria-label="Character navigation" className={styles.mobileBar}>
        {previousCharacter ? (
          <button
            type="button"
            onClick={() => onSelect(previousCharacter.id)}
            aria-label={`Previous character: ${previousCharacter.name}`}
            className={styles.mobileNavBtn}
            style={{
              "--preview-accent": previousCharacter.theme?.primary || "#C6AC7C",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
              className={styles.mobileChevron}
            >
              <path
                d="M15 5L8 12L15 19"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className={styles.mobileAvatarFrame}>
              <Image
                src={previousCharacter.images.profile}
                alt=""
                fill
                sizes="40px"
                className={styles.avatar}
              />
            </span>
          </button>
        ) : (
          <span className={styles.mobileSpacer} aria-hidden="true" />
        )}

        <div className={styles.mobileCenter}>
          <span className={styles.counter} aria-live="polite">
            <strong>{formatIndex(currentIndex)}</strong>
            <span className={styles.slash}>/</span>
            <span>{String(total).padStart(2, "0")}</span>
          </span>
          <button
            type="button"
            onClick={openRoster}
            aria-haspopup="dialog"
            aria-expanded={rosterOpen}
            aria-label="Open character roster"
            className={styles.mobileRosterBtn}
          >
            Roster
          </button>
        </div>

        {nextCharacter ? (
          <button
            type="button"
            onClick={() => onSelect(nextCharacter.id)}
            aria-label={isNextMystery ? "Next character: Unknown" : `Next character: ${nextCharacter.name}`}
            className={styles.mobileNavBtn}
            style={{
              "--preview-accent": isNextMystery
                ? "#94A3B8"
                : nextCharacter.theme?.primary || "#C6AC7C",
            }}
          >
            {isNextMystery ? (
              <span className={styles.mobileMysteryFrame} aria-hidden="true">?</span>
            ) : (
              <span className={styles.mobileAvatarFrame}>
                <Image
                  src={nextCharacter.images.profile}
                  alt=""
                  fill
                  sizes="40px"
                  className={styles.avatar}
                />
              </span>
            )}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
              className={styles.mobileChevron}
            >
              <path
                d="M9 5L16 12L9 19"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          <span className={styles.mobileSpacer} aria-hidden="true" />
        )}
      </nav>

      {/* Character Roster Overlay (scales dynamically to all 21+ characters) */}
      {rosterOpen && (
        <div
          ref={overlayRef}
          className={styles.overlay}
          data-lenis-prevent
          onClick={(event) => {
            if (event.target === overlayRef.current) closeRoster();
          }}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="character-roster-title"
            className={styles.panel}
          >
            <div className={styles.panelHeader}>
              <div>
                <p className={styles.panelEyebrow}>
                  {String(total).padStart(2, "0")} Files Available
                </p>
                <h2 id="character-roster-title" className={styles.panelTitle}>
                  Character Roster
                </h2>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeRoster}
                aria-label="Close character roster"
                className={styles.closeButton}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div className={styles.rosterGrid} data-lenis-prevent>
              {characters.map((character, index) => {
                const isActive = character.id === selectedId;
                const cardAccent = character.theme?.primary || "#C6AC7C";

                return (
                  <button
                    key={character.id}
                    type="button"
                    data-roster-card
                    aria-pressed={isActive}
                    onClick={() => handleRosterSelect(character.id)}
                    className={`${styles.card} ${isActive ? styles.cardActive : ""}`}
                    style={{ "--card-accent": cardAccent }}
                  >
                    <span className={styles.portraitWrap}>
                      <Image
                        src={character.images.profile}
                        alt={character.name}
                        fill
                        sizes="(max-width: 639px) 44vw, (max-width: 1023px) 22vw, 180px"
                        className={styles.portrait}
                      />
                      <span aria-hidden="true" className={styles.sheen} />
                      <span aria-hidden="true" className={styles.vignette} />
                      <span aria-hidden="true" className={styles.indexTag}>
                        {formatIndex(index)}
                      </span>
                      <span className={styles.meta}>
                        <span className={styles.cardName}>{character.name}</span>
                        <span className={styles.cardAlias}>
                          {character.realName}
                        </span>
                      </span>
                      <span aria-hidden="true" className={styles.activeBar} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
