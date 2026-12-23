"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./MagnetoEffects.module.css";

const DEBRIS_ASSETS = {
  rebar: "/images/characters/magneto/debris/bent-rebar.webp",
  pipe: "/images/characters/magneto/debris/broken-pipe.webp",
  panel: "/images/characters/magneto/debris/crushed-panel.webp",
  machinery: "/images/characters/magneto/debris/machinery.webp",
  beam: "/images/characters/magneto/debris/steel-beam.webp",
};

// 18 art-directed instances across 3 depth layers (desktop: 18, tablet: 13, mobile: 9).
// Mass drives real inertia: machinery 0.8 | rebar 1.2 | pipe 2.0 | panel 3.5 | beam 5.0
const DEBRIS_SPECS = [
  // Heavy structural beams (behind Magneto framing his silhouette diagonally)
  { id: "b1", src: DEBRIS_ASSETS.beam, size: 220, x: 0.77, y: 0.25, rot: -28, mass: 5.0, depth: "back", minTier: 0 },
  { id: "b2", src: DEBRIS_ASSETS.beam, size: 195, x: 0.56, y: 0.72, rot: 22, mass: 5.0, depth: "back", minTier: 1 },
  { id: "b3", src: DEBRIS_ASSETS.beam, size: 175, x: 0.88, y: 0.66, rot: -46, mass: 5.0, depth: "mid", minTier: 2 },

  // Crushed vehicle panels (midground anchor wreckage)
  { id: "p1", src: DEBRIS_ASSETS.panel, size: 168, x: 0.53, y: 0.28, rot: -16, mass: 3.5, depth: "back", minTier: 0 },
  { id: "p2", src: DEBRIS_ASSETS.panel, size: 156, x: 0.89, y: 0.32, rot: 19, mass: 3.5, depth: "mid", minTier: 2 },

  // Broken industrial pipes
  { id: "pi1", src: DEBRIS_ASSETS.pipe, size: 118, x: 0.62, y: 0.16, rot: 34, mass: 2.0, depth: "back", minTier: 0 },
  { id: "pi2", src: DEBRIS_ASSETS.pipe, size: 108, x: 0.83, y: 0.52, rot: -58, mass: 2.0, depth: "mid", minTier: 0 },
  { id: "pi3", src: DEBRIS_ASSETS.pipe, size: 100, x: 0.49, y: 0.58, rot: 12, mass: 2.0, depth: "mid", minTier: 1 },
  { id: "pi4", src: DEBRIS_ASSETS.pipe, size: 94, x: 0.74, y: 0.78, rot: -14, mass: 2.0, depth: "front", minTier: 2 },

  // Curved bent rebar arcs
  { id: "r1", src: DEBRIS_ASSETS.rebar, size: 116, x: 0.58, y: 0.42, rot: -24, mass: 1.2, depth: "mid", minTier: 0 },
  { id: "r2", src: DEBRIS_ASSETS.rebar, size: 108, x: 0.82, y: 0.19, rot: 42, mass: 1.2, depth: "back", minTier: 0 },
  { id: "r3", src: DEBRIS_ASSETS.rebar, size: 96, x: 0.61, y: 0.68, rot: 115, mass: 1.2, depth: "front", minTier: 1 },
  { id: "r4", src: DEBRIS_ASSETS.rebar, size: 92, x: 0.91, y: 0.48, rot: -74, mass: 1.2, depth: "mid", minTier: 2 },

  // Fast-reacting dense machinery fragments
  { id: "m1", src: DEBRIS_ASSETS.machinery, size: 78, x: 0.52, y: 0.43, rot: 14, mass: 0.8, depth: "front", minTier: 0 },
  { id: "m2", src: DEBRIS_ASSETS.machinery, size: 68, x: 0.85, y: 0.4, rot: -38, mass: 0.8, depth: "front", minTier: 0 },
  { id: "m3", src: DEBRIS_ASSETS.machinery, size: 64, x: 0.66, y: 0.14, rot: 62, mass: 0.8, depth: "back", minTier: 0 },
  { id: "m4", src: DEBRIS_ASSETS.machinery, size: 72, x: 0.47, y: 0.72, rot: -22, mass: 0.8, depth: "front", minTier: 1 },
  { id: "m5", src: DEBRIS_ASSETS.machinery, size: 62, x: 0.79, y: 0.74, rot: 88, mass: 0.8, depth: "mid", minTier: 2 },
];

export default function MagnetoEffects() {
  const [interacted, setInteracted] = useState(false);

  const wrapperRef = useRef(null);
  const pulseRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const section = wrapper?.closest("section");
    if (!wrapper || !section) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const getTier = () => {
      if (window.matchMedia("(max-width: 639px)").matches) return 0; // 9 items
      if (window.matchMedia("(max-width: 899px)").matches) return 1; // 13 items
      return 2; // 18 items
    };

    let deviceTier = getTier();
    let rect = section.getBoundingClientRect();
    const ro = new ResizeObserver(() => {
      rect = section.getBoundingClientRect();
      deviceTier = getTier();
    });
    ro.observe(section);

    const items = itemRefs.current;
    const pulseEl = pulseRef.current;

    // Mutable physics state stored in refs — zero React re-renders per frame.
    const ptr = {
      x: rect.width * 0.69,
      y: rect.height * 0.46,
      active: false,
      gathering: false,
      charge: 0,
    };

    const sim = DEBRIS_SPECS.map((s) => ({
      x: s.x * rect.width,
      y: s.y * rect.height,
      vx: 0,
      vy: 0,
      rot: s.rot,
      vr: 0,
      phase: (s.x * 11 + s.y * 7) * Math.PI,
    }));

    let time = 0;

    const onPointerMove = (e) => {
      if (e.target.closest("button, a, [role='dialog']")) return;
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      ptr.active = true;
    };

    const onPointerLeave = () => {
      ptr.active = false;
      ptr.gathering = false;
    };

    const onPointerDown = (e) => {
      if (e.target.closest("button, a, [role='dialog']")) return;
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      ptr.active = true;
      ptr.gathering = true;
    };

    const onPointerUp = () => {
      if (!ptr.gathering) return;
      ptr.gathering = false;
      const blast = 8 + ptr.charge * 28;

      for (let i = 0; i < DEBRIS_SPECS.length; i += 1) {
        const s = DEBRIS_SPECS[i];
        if (s.minTier > deviceTier) continue;
        const f = sim[i];
        const dx = f.x - ptr.x;
        const dy = f.y - ptr.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 480) {
          const impulse = (blast / s.mass) * (1 - dist / 520);
          f.vx += (dx / dist) * impulse;
          f.vy += (dy / dist) * impulse;
          f.vr += (i % 2 === 0 ? 1 : -1) * impulse * 0.72;
        }
      }

      if (pulseEl) {
        pulseEl.style.left = `${ptr.x}px`;
        pulseEl.style.top = `${ptr.y}px`;
        gsap.killTweensOf(pulseEl);
        gsap.fromTo(
          pulseEl,
          { opacity: 0.68, scale: 0.2 },
          { opacity: 0, scale: 1.6 + ptr.charge * 1.35, duration: 0.68, ease: "power2.out" }
        );
      }

      ptr.charge = 0;
      setInteracted(true);
    };

    const tick = (_, deltaMs) => {
      const dt = Math.min(deltaMs, 40) / 1000;
      time += dt;

      if (ptr.gathering) {
        ptr.charge = Math.min(1, ptr.charge + dt / 1.55);
      } else {
        ptr.charge = Math.max(0, ptr.charge - dt * 1.6);
      }

      const magIntensity = ptr.active ? Math.max(ptr.charge, 0.24) : 0;
      wrapper.style.setProperty("--mag", magIntensity.toFixed(2));
      section.style.setProperty("--mag-power", magIntensity.toFixed(2));

      const attractRadius = ptr.gathering ? 520 : 300;
      const pullGain = ptr.gathering ? 220 + ptr.charge * 460 : 95;

      for (let i = 0; i < DEBRIS_SPECS.length; i += 1) {
        const el = items[i];
        if (!el) continue;
        const s = DEBRIS_SPECS[i];
        if (s.minTier > deviceTier) {
          el.style.display = "none";
          continue;
        }
        el.style.display = "block";

        const f = sim[i];
        const restX = s.x * rect.width;
        const restY =
          s.y * rect.height + (reduced ? 0 : Math.sin(time * 0.7 + f.phase) * (s.mass > 3 ? 4 : 8));

        // Mass-weighted recovery spring back to suspended resting wreckage formation.
        const springK = 2.4 / s.mass;
        f.vx += (restX - f.x) * springK * dt * 6;
        f.vy += (restY - f.y) * springK * dt * 6;
        f.vr += (s.rot - f.rot) * (0.8 / s.mass) * dt * 2;

        // Pointer magnetic attraction/gathering with cluster spacing offset.
        if (ptr.active && !reduced) {
          const offsetAngle = (i / DEBRIS_SPECS.length) * Math.PI * 2 + time * 0.4;
          const clusterR = ptr.gathering ? 42 + (i % 4) * 26 : 0;
          const tx = ptr.x + Math.cos(offsetAngle) * clusterR;
          const ty = ptr.y + Math.sin(offsetAngle) * clusterR;
          const dx = tx - f.x;
          const dy = ty - f.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < attractRadius) {
            const falloff = 1 - dist / attractRadius;
            const force = (pullGain * falloff) / s.mass;
            f.vx += (dx / dist) * force * dt * 2.2;
            f.vy += (dy / dist) * force * dt * 2.2;
            f.vr += (ptr.gathering ? 2.6 : 0.9) * falloff * (i % 2 === 0 ? 1 : -1) * dt * 6;
          }
        }

        // Physical inertia damping.
        f.vx *= 0.87;
        f.vy *= 0.87;
        f.vr *= 0.89;

        f.x += f.vx;
        f.y += f.vy;
        f.rot += f.vr;

        const scale = deviceTier === 0 ? 0.62 : deviceTier === 1 ? 0.82 : 1;
        const drawSize = s.size * scale;
        el.style.width = `${drawSize.toFixed(0)}px`;
        el.style.height = `${drawSize.toFixed(0)}px`;
        el.style.transform = `translate3d(${(f.x - drawSize / 2).toFixed(1)}px, ${(f.y - drawSize / 2).toFixed(1)}px, 0) rotate(${f.rot.toFixed(1)}deg)`;
      }
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      ro.disconnect();
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      section.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      gsap.ticker.remove(tick);
      if (pulseEl) gsap.killTweensOf(pulseEl);
      section.style.removeProperty("--mag-power");
    };
  }, []);

  const renderDebrisGroup = (filterFn) =>
    DEBRIS_SPECS.map((s, idx) =>
      filterFn(s) ? (
        <div
          key={s.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          className={`${styles.debrisItem} ${
            s.depth === "back" ? styles.depthBack : s.depth === "mid" ? styles.depthMid : styles.depthFront
          }`}
        >
          <Image
            src={s.src}
            alt=""
            fill
            sizes="(max-width: 639px) 130px, 220px"
            draggable={false}
            className={styles.debrisImg}
          />
        </div>
      ) : null
    );

  return (
    <>
      {/* Background & Midground photorealistic metallic wreckage behind Magneto */}
      <div ref={wrapperRef} aria-hidden="true" className={styles.wrapper}>
        <svg viewBox="0 0 640 420" fill="none" className={styles.fieldSvg}>
          <ellipse cx="320" cy="210" rx="280" ry="120" transform="rotate(-14 320 210)" stroke="#D8B4FE" strokeWidth="0.9" opacity="0.55" />
          <ellipse cx="320" cy="210" rx="250" ry="140" transform="rotate(20 320 210)" stroke="#A855F7" strokeWidth="0.8" opacity="0.45" />
        </svg>
        {renderDebrisGroup((s) => s.depth === "back" || s.depth === "mid")}
      </div>

      {/* Foreground debris + release magnetic pressure wave */}
      <div aria-hidden="true" className={styles.frontLayer}>
        <div ref={pulseRef} className={styles.pulseWave} />
        {renderDebrisGroup((s) => s.depth === "front")}
      </div>

      {/* Restrained, readable cinematic instruction */}
      <div className={`${styles.hint} ${interacted ? styles.hintFaded : ""}`} aria-hidden="true">
        <span className={styles.hintTitle}>Command the Metal</span>
        <span className={styles.hintSub}>Move to attract · Hold to gather · Release to repel</span>
      </div>
    </>
  );
}
