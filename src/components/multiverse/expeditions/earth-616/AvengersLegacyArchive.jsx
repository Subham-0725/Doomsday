"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { characters } from "../../../../data/characters";
import AvengersEmblem from "./AvengersEmblem";
import styles from "./Earth616Expedition.module.css";

const CHAR_BY_ID = Object.fromEntries(characters.map((c) => [c.id, c]));

// Orbital coordinates around the holographic monument for the 6 curated Earth-616 figures.
const ORBIT_ANGLES = [-90, -30, 30, 90, 150, 210];

export default function AvengersLegacyArchive({
  characterIds,
  isOpen,
  onToggle,
  onPreviewChange,
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const nodeRefs = useRef([]);
  const filamentRef = useRef(null);

  const members = (characterIds || [])
    .map((id) => CHAR_BY_ID[id])
    .filter(Boolean)
    .slice(0, 6);

  const selectedMember = selectedId ? CHAR_BY_ID[selectedId] : null;

  useEffect(() => {
    onPreviewChange?.(Boolean(selectedMember));
  }, [selectedMember, onPreviewChange]);

  // Staggered Legacy Awakening timeline when archive opens.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const nodes = nodeRefs.current.filter(Boolean);
    const tl = gsap.timeline();

    if (filamentRef.current) {
      tl.fromTo(
        filamentRef.current,
        { opacity: 0, scale: 0.65 },
        { opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" },
        0.15
      );
    }

    if (nodes.length > 0) {
      tl.fromTo(
        nodes,
        { opacity: 0, scale: 0.6 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.48,
          stagger: 0.08,
          ease: "power2.out",
        },
        0.28
      );
    }

    return () => tl.kill();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (selectedId) setSelectedId(null);
        else onToggle(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, selectedId, onToggle]);

  const handleClose = () => {
    setSelectedId(null);
    setHoveredId(null);
    onToggle(false);
  };

  return (
    <>
      <div className={`${styles.archiveWrap} ${isOpen ? styles.archiveOpen : ""}`}>
        <div className={styles.emblemStage}>
          {/* Connecting gold energy filaments when archive is open */}
          {isOpen && (
            <svg
              ref={filamentRef}
              viewBox="0 0 380 380"
              fill="none"
              aria-hidden="true"
              className={styles.filamentSvg}
            >
              {members.map((m, idx) => {
                const rad = (ORBIT_ANGLES[idx] * Math.PI) / 180;
                const x2 = 190 + Math.cos(rad) * 144;
                const y2 = 190 + Math.sin(rad) * 144;
                const lit = hoveredId === m.id || selectedId === m.id;
                return (
                  <line
                    key={m.id}
                    x1="190"
                    y1="190"
                    x2={x2}
                    y2={y2}
                    stroke={lit ? "#E8C78D" : "rgba(198,172,124,0.34)"}
                    strokeWidth={lit ? "1.8" : "0.9"}
                  />
                );
              })}
            </svg>
          )}

          <button
            type="button"
            onClick={() => (isOpen ? handleClose() : onToggle(true))}
            aria-expanded={isOpen}
            aria-label={
              isOpen ? "Close Legacy Archive" : "Activate Legacy Archive"
            }
            className={styles.emblemBtn}
          >
            <AvengersEmblem active={isOpen} />
          </button>

          {/* Circular orbital portraits (desktop) / 3x2 grid (mobile) */}
          {isOpen && (
            <div
              className={styles.orbitRing}
              role="group"
              aria-label="Avengers Legacy Archive"
            >
              {members.map((char, idx) => {
                const angle = ORBIT_ANGLES[idx];
                const isSelected = selectedId === char.id;
                const isHovered = hoveredId === char.id;
                const dimmed = Boolean(hoveredId && !isHovered && !isSelected);
                return (
                  <button
                    key={char.id}
                    ref={(el) => {
                      nodeRefs.current[idx] = el;
                    }}
                    type="button"
                    style={{
                      "--angle": `${angle}deg`,
                      opacity: dimmed ? 0.55 : 1,
                    }}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredId(char.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(char.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => setSelectedId(isSelected ? null : char.id)}
                    className={`${styles.orbitNode} ${
                      isSelected ? styles.nodeSelected : ""
                    } ${isHovered ? styles.nodeHovered : ""}`}
                  >
                    <span className={styles.nodeAvatar}>
                      <Image
                        src={char.images.profile}
                        alt={char.name}
                        width={56}
                        height={56}
                        className={styles.nodeImg}
                      />
                    </span>
                    <span className={`type-label ${styles.nodeLabel}`}>
                      {char.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => (isOpen ? handleClose() : onToggle(true))}
          className={`type-label ${styles.archiveToggleBtn}`}
        >
          {isOpen ? "Close Archive" : "Activate Legacy Archive"}
        </button>
      </div>

      {/* Dedicated cinematic holographic Character Dossier overlay */}
      {isOpen && selectedMember && (
        <div
          className={styles.dossierOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedMember.name} — Character Record`}
        >
          <div className={styles.dossierPanel}>
            <div className={styles.dossierVisual}>
              <Image
                src={selectedMember.images.render || selectedMember.images.profile}
                alt={selectedMember.name}
                fill
                sizes="(max-width: 768px) 60vw, 340px"
                className={styles.dossierRender}
              />
            </div>

            <div className={styles.dossierBody}>
              <p className={`type-label ${styles.dossierEyebrow}`}>
                Legacy Archive / Character Record
              </p>
              <h3 className={`type-royal-title ${styles.dossierName}`}>
                {selectedMember.name}
              </h3>
              <p className={`type-narrative ${styles.dossierTitle}`}>
                {selectedMember.title}
              </p>
              <p className={`type-body ${styles.dossierDesc}`}>
                {selectedMember.description}
              </p>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className={`type-label ${styles.dossierClose}`}
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
