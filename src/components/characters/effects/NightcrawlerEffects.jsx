"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import {
  NIGHTCRAWLER_FOOT_PADDING,
  ORIGIN_DESTINATION_ID,
  computeStageDestinations,
  getDestinationById,
} from "./nightcrawlerDestinations";
import styles from "./NightcrawlerEffects.module.css";

// Deterministic sparse atmospheric motes (20 desktop / 14 tablet / 8 mobile).
const MOTES = [
  { x: 54, y: 20, size: 2.5, dur: 5.8, delay: 0.2, dx: 7, dy: -20, gold: false },
  { x: 63, y: 28, size: 2, dur: 6.4, delay: 0.9, dx: -8, dy: -16, gold: false },
  { x: 75, y: 22, size: 2.5, dur: 6.0, delay: 1.5, dx: 5, dy: -22, gold: true },
  { x: 83, y: 33, size: 2, dur: 5.2, delay: 0.4, dx: -10, dy: -18, gold: false },
  { x: 60, y: 45, size: 2, dur: 6.8, delay: 1.1, dx: 8, dy: -22, gold: false },
  { x: 79, y: 48, size: 2.5, dur: 5.6, delay: 0.7, dx: -7, dy: -17, gold: false },
  { x: 68, y: 62, size: 2, dur: 6.5, delay: 1.8, dx: 6, dy: -20, gold: true },
  { x: 86, y: 58, size: 2, dur: 6.0, delay: 0.3, dx: -8, dy: -18, gold: false },
  // 9–14 (hidden on mobile)
  { x: 50, y: 36, size: 2, dur: 6.4, delay: 1.6, dx: 9, dy: -18, gold: false },
  { x: 90, y: 26, size: 2, dur: 6.1, delay: 0.8, dx: -6, dy: -18, gold: false },
  { x: 54, y: 68, size: 2, dur: 6.8, delay: 1.3, dx: 7, dy: -15, gold: false },
  { x: 88, y: 70, size: 2, dur: 5.6, delay: 1.2, dx: -8, dy: -20, gold: true },
  { x: 65, y: 14, size: 2, dur: 6.2, delay: 0.5, dx: 4, dy: -14, gold: false },
  { x: 76, y: 80, size: 2, dur: 6.5, delay: 1.9, dx: -6, dy: -18, gold: false },
  // 15–20 (desktop only)
  { x: 46, y: 25, size: 2, dur: 7.0, delay: 0.9, dx: 6, dy: -16, gold: false },
  { x: 93, y: 42, size: 2, dur: 6.2, delay: 1.4, dx: -7, dy: -18, gold: false },
  { x: 51, y: 78, size: 2, dur: 5.8, delay: 0.3, dx: 8, dy: -17, gold: false },
  { x: 91, y: 75, size: 2, dur: 6.7, delay: 1.7, dx: -5, dy: -15, gold: false },
  { x: 58, y: 83, size: 2, dur: 5.9, delay: 2.1, dx: -6, dy: -19, gold: false },
  { x: 71, y: 38, size: 2, dur: 5.6, delay: 1.5, dx: -7, dy: -20, gold: false },
];

const RENDER_SRC = "/images/characters/nightcrawler/render.webp";
const BAMF_SMOKE_SRC = "/images/characters/nightcrawler/effects/bamf-smoke.webp";
const RIFT_SMOKE_SRC = "/images/characters/nightcrawler/effects/rift-smoke.webp";

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function NightcrawlerEffects() {
  const rootRef = useRef(null);
  const posterRef = useRef(null);
  const riftAbyssRef = useRef(null);
  const riftGlowRef = useRef(null);
  const groundShadowRef = useRef(null);
  const groundDisturbRef = useRef(null);
  const smokeRefs = useRef([]);
  const moteRefs = useRef([]);

  // Pooled origin (0) and destination (1) BAMF burst elements
  const poolAnchorRefs = useRef([]);
  const poolFlashRefs = useRef([]);
  const poolWordRefs = useRef([]);
  const poolPuffRefs = useRef([[], []]);

  // Bounded pool of 3 masked spectral afterimage slots
  const afterimageRefs = useRef([]);
  const afterimageCursorRef = useRef(0);

  // Authoritative synchronous refs to avoid race conditions during rapid clicks
  const stateRef = useRef("idle");
  const currentDestIdRef = useRef(ORIGIN_DESTINATION_ID);
  const stageMetricsRef = useRef({ width: 0, height: 0, baseFigureHeight: 0, destinations: {} });
  const activeTimelineRef = useRef(null);
  const pulseTimeoutRef = useRef(null);

  const [stageDestinations, setStageDestinations] = useState({});
  const [currentDestId, setCurrentDestId] = useState(ORIGIN_DESTINATION_ID);
  const [isBusy, setIsBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const availableDestinationList = useMemo(
    () => Object.values(stageDestinations),
    [stageDestinations]
  );

  const getCharacterNodes = useCallback(() => {
    const poster = posterRef.current || rootRef.current?.closest("section");
    if (!poster) return null;
    posterRef.current = poster;
    return {
      poster,
      posEl: poster.querySelector("[data-nc-pos]"),
      scaleEl: poster.querySelector("[data-nc-scale]"),
      figureEl: poster.querySelector("[data-figure]"),
      renderEl: poster.querySelector("[data-figure] img"),
    };
  }, []);

  const triggerTypographyPulse = useCallback((kind, durationMs = 200) => {
    const poster = posterRef.current || rootRef.current?.closest("section");
    if (!poster) return;
    if (pulseTimeoutRef.current) window.clearTimeout(pulseTimeoutRef.current);
    poster.setAttribute("data-nc-pulse", kind);
    pulseTimeoutRef.current = window.setTimeout(() => {
      poster.removeAttribute("data-nc-pulse");
      pulseTimeoutRef.current = null;
    }, durationMs);
  }, []);

  // Coordinated Dimensional Rift reaction (contraction on disappear, subtle resonance on reveal)
  const reactRift = useCallback((timeline, startAt, kind = "implosion", intensity = 1.0) => {
    const abyss = riftAbyssRef.current;
    const glow = riftGlowRef.current;
    if (kind === "implosion") {
      if (abyss) {
        timeline.to(
          abyss,
          { scaleX: 0.88, scaleY: 0.96, opacity: 1, duration: 0.12, ease: "power2.in" },
          startAt
        );
      }
      if (glow) {
        timeline.to(
          glow,
          { opacity: Math.min(0.92, 0.72 * intensity), scale: 0.92, duration: 0.11, ease: "power2.in" },
          startAt
        );
      }
    } else {
      if (abyss) {
        timeline.to(
          abyss,
          { scaleX: 1.06, scaleY: 1.02, opacity: 0.92, duration: 0.16, ease: "power2.out" },
          startAt
        );
        timeline.to(
          abyss,
          { scaleX: 1, scaleY: 1, opacity: 0.92, duration: 0.42, ease: "power2.out" },
          startAt + 0.16
        );
      }
      if (glow) {
        timeline.to(
          glow,
          { opacity: Math.min(0.96, 0.84 * intensity), scale: 1.1, duration: 0.16, ease: "power2.out" },
          startAt
        );
        timeline.to(
          glow,
          { opacity: 0.46, scale: 1, duration: 0.46, ease: "power2.out" },
          startAt + 0.16
        );
      }
    }
  }, []);

  const applyDestinationToCharacter = useCallback(
    (destId, immediate = true) => {
      const nodes = getCharacterNodes();
      const metrics = stageMetricsRef.current;
      const dest = metrics.destinations[destId] || getDestinationById(destId);
      if (!nodes?.posEl || !dest) return;

      const { posEl, scaleEl, renderEl } = nodes;
      const isMobile = metrics.width > 0 && metrics.width < 640;

      if (dest.isOrigin) {
        posEl.style.left = "";
        posEl.style.bottom = "";
        posEl.style.top = "";
        posEl.style.translate = "";
        if (scaleEl) gsap.set(scaleEl, { scale: 1 });
        if (renderEl) renderEl.style.filter = dest.lighting || "";
        if (groundShadowRef.current) {
          groundShadowRef.current.style.left = "";
          groundShadowRef.current.style.bottom = "";
          groundShadowRef.current.style.top = "";
          groundShadowRef.current.style.width = "";
          groundShadowRef.current.style.height = "";
          groundShadowRef.current.style.opacity = "";
        }
      } else {
        const footPadPx =
          (dest.figureHeight || metrics.baseFigureHeight * dest.scale) * NIGHTCRAWLER_FOOT_PADDING;
        if (isMobile) {
          const topPx = dest.y - metrics.baseFigureHeight + footPadPx;
          posEl.style.left = `${dest.x}px`;
          posEl.style.top = `${topPx}px`;
          posEl.style.bottom = "auto";
          posEl.style.translate = "-50% 0";
        } else {
          const bottomPx = metrics.height - dest.y - footPadPx;
          posEl.style.left = `${dest.x}px`;
          posEl.style.bottom = `${bottomPx}px`;
          posEl.style.top = "auto";
          posEl.style.translate = "-50% 0";
        }

        if (scaleEl) gsap.set(scaleEl, { scale: dest.scale });
        if (renderEl && dest.lighting) renderEl.style.filter = dest.lighting;
        if (groundShadowRef.current) {
          const sh = groundShadowRef.current;
          sh.style.left = `${dest.x}px`;
          if (isMobile) {
            sh.style.top = `${dest.y - dest.shadowHeight * 0.45}px`;
            sh.style.bottom = "auto";
          } else {
            sh.style.bottom = `${metrics.height - dest.y - dest.shadowHeight * 0.5}px`;
            sh.style.top = "auto";
          }
          sh.style.width = `${dest.shadowWidth}px`;
          sh.style.height = `${dest.shadowHeight}px`;
          sh.style.opacity = String(dest.shadow.opacity);
        }
      }

      if (immediate && nodes.figureEl) {
        gsap.set(nodes.figureEl, { opacity: 1 });
      }
      currentDestIdRef.current = dest.id;
      setCurrentDestId(dest.id);
    },
    [getCharacterNodes]
  );

  /**
   * Two genuinely distinct charcoal BAMF smoke animations sharing the reusable pool:
   * - variant: "implosion" (disappearance) — pulls smoke INWARD while concealing Nightcrawler
   * - variant: "expansion" (reappearance) — bursts smoke OUTWARD revealing Nightcrawler
   * Sized proportionally to Nightcrawler's rendered bounds (1.28x width, 1.06x height).
   */
  const schedulePoolBurst = useCallback(
    (timeline, poolIndex, dest, startAt, options = {}) => {
      const anchor = poolAnchorRefs.current[poolIndex];
      const flash = poolFlashRefs.current[poolIndex];
      const word = poolWordRefs.current[poolIndex];
      const puffs = (poolPuffRefs.current[poolIndex] || []).filter(Boolean);
      if (!anchor || !flash || puffs.length === 0) return;

      const metrics = stageMetricsRef.current;
      const figH = dest?.figureHeight || metrics.baseFigureHeight * (dest?.scale ?? 1);
      const figW = dest?.figureWidth || figH * (899 / 1083);
      const burstW = figW * 1.28;
      const burstH = figH * 1.06;
      const centerX = dest?.x ?? metrics.width * 0.69;
      const centerY = dest?.smokeCenterY ?? metrics.height * 0.49;
      const variant = options.variant || "expansion";
      const intensity = options.intensity ?? 1;
      const rotOffset = options.rotOffset ?? poolIndex * 43;
      const fadeOutDur = options.fadeOutDur ?? 0.56;

      timeline.set(
        anchor,
        {
          left: `${centerX}px`,
          top: `${centerY}px`,
          width: `${burstW}px`,
          height: `${burstH}px`,
        },
        startAt
      );

      if (variant === "implosion") {
        // Inward dimensional collapse
        timeline.fromTo(
          flash,
          { opacity: 0, scale: 1.02 },
          { opacity: Math.min(0.82, 0.58 * intensity), scale: 0.42, duration: 0.12, ease: "power2.in" },
          startAt
        );
        timeline.to(flash, { opacity: 0, scale: 0.22, duration: 0.16, ease: "power2.out" }, startAt + 0.12);

        const implosionConfigs = [
          { r0: -22 + rotOffset, r1: 8 + rotOffset, s0: 1.18, s1: 0.34, peak: 0.9 * intensity, d: 0 },
          { r0: 118 + rotOffset, r1: 146 + rotOffset, s0: 1.1, s1: 0.28, peak: 0.78 * intensity, d: 0.02 },
          { r0: -98 + rotOffset, r1: -72 + rotOffset, s0: 1.24, s1: 0.38, peak: 0.64 * intensity, d: 0.04 },
        ];
        puffs.forEach((el, idx) => {
          const cfg = implosionConfigs[idx] || implosionConfigs[0];
          const t = startAt + cfg.d;
          timeline.fromTo(
            el,
            { opacity: 0.28, scale: cfg.s0, rotation: cfg.r0 },
            { opacity: Math.min(1, cfg.peak), scale: 0.86, rotation: (cfg.r0 + cfg.r1) * 0.5, duration: 0.06, ease: "power2.out" },
            t
          );
          timeline.to(
            el,
            { opacity: 0, scale: cfg.s1, rotation: cfg.r1, duration: 0.14, ease: "power3.in" },
            t + 0.06
          );
        });
      } else {
        // Outward dimensional emergence
        timeline.fromTo(
          flash,
          { opacity: 0, scale: 0.28 },
          { opacity: Math.min(0.88, 0.68 * intensity), scale: 0.96, duration: 0.1, ease: "power2.out" },
          startAt
        );
        timeline.to(flash, { opacity: 0, scale: 1.18, duration: 0.34, ease: "power2.out" }, startAt + 0.1);

        const expansionConfigs = [
          { r0: -14 + rotOffset, r1: 16 + rotOffset, s0: 0.3, sMid: 1.02, sEnd: 1.22, peak: 0.92 * intensity, d: 0 },
          { r0: 124 + rotOffset, r1: 156 + rotOffset, s0: 0.26, sMid: 0.96, sEnd: 1.18, peak: 0.8 * intensity, d: 0.03 },
          { r0: -88 + rotOffset, r1: -56 + rotOffset, s0: 0.36, sMid: 1.06, sEnd: 1.26, peak: 0.66 * intensity, d: 0.05 },
        ];
        puffs.forEach((el, idx) => {
          const cfg = expansionConfigs[idx] || expansionConfigs[0];
          const t = startAt + cfg.d;
          timeline.fromTo(
            el,
            { opacity: 0, scale: cfg.s0, rotation: cfg.r0 },
            { opacity: Math.min(1, cfg.peak), scale: cfg.sMid, rotation: (cfg.r0 + cfg.r1) * 0.5, duration: 0.14, ease: "power3.out" },
            t
          );
          timeline.to(
            el,
            { opacity: 0, scale: cfg.sEnd, rotation: cfg.r1, duration: fadeOutDur, ease: "power2.out" },
            t + 0.12
          );
        });
      }

      if (word && options.showWord) {
        timeline.fromTo(
          word,
          { opacity: 0, scale: 0.86, y: 4 },
          { opacity: 0.84, scale: 1, y: -4, duration: 0.11, ease: "power2.out" },
          startAt + 0.03
        );
        timeline.to(
          word,
          { opacity: 0, scale: 1.08, y: -12, duration: 0.24, ease: "power2.in" },
          startAt + 0.15
        );
      }
    },
    []
  );

  // Subtle localized floor disturbance upon reappearance (scaled to destination depth)
  const triggerGroundDisturbance = useCallback((timeline, dest, startAt) => {
    const el = groundDisturbRef.current;
    if (!el || !dest) return;
    const width = Math.max(96, dest.figureWidth * 1.15);
    const height = Math.max(22, width * 0.2);

    timeline.set(
      el,
      {
        left: `${dest.x}px`,
        top: `${dest.y}px`,
        width: `${width}px`,
        height: `${height}px`,
      },
      startAt
    );
    timeline.fromTo(
      el,
      { opacity: 0, scale: 0.48 },
      { opacity: 0.78 * Math.max(0.5, dest.scale), scale: 1.02, duration: 0.14, ease: "power2.out" },
      startAt
    );
    timeline.to(el, { opacity: 0, scale: 1.28, duration: 0.42, ease: "power2.out" }, startAt + 0.14);
  }, []);

  // Bounded masked Shadow Echo at departure position (150–300ms lifetime)
  const spawnAfterimage = useCallback((timeline, dest, startAt, duration = 0.24) => {
    const slotIdx = afterimageCursorRef.current % 3;
    afterimageCursorRef.current += 1;
    const el = afterimageRefs.current[slotIdx];
    if (!el || !dest) return;

    const metrics = stageMetricsRef.current;
    const isMobile = metrics.width > 0 && metrics.width < 640;
    const heightPx = dest.figureHeight || metrics.baseFigureHeight * dest.scale;
    const footPadPx = heightPx * NIGHTCRAWLER_FOOT_PADDING;

    if (isMobile) {
      timeline.set(
        el,
        {
          left: `${dest.x}px`,
          top: `${dest.y - heightPx + footPadPx}px`,
          bottom: "auto",
          height: `${heightPx}px`,
          opacity: 0.34,
          x: -3,
        },
        startAt
      );
    } else {
      timeline.set(
        el,
        {
          left: `${dest.x}px`,
          bottom: `${metrics.height - dest.y - footPadPx}px`,
          top: "auto",
          height: `${heightPx}px`,
          opacity: 0.34,
          x: -3,
        },
        startAt
      );
    }
    timeline.to(el, { opacity: 0, x: -9, duration, ease: "power2.out" }, startAt + 0.03);
  }, []);

  const clearTemporaryEffects = useCallback(() => {
    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }
    if (pulseTimeoutRef.current) {
      window.clearTimeout(pulseTimeoutRef.current);
      pulseTimeoutRef.current = null;
    }
    posterRef.current?.removeAttribute("data-nc-pulse");
    if (groundDisturbRef.current) gsap.set(groundDisturbRef.current, { opacity: 0 });
    afterimageRefs.current.forEach((el) => {
      if (el) gsap.set(el, { opacity: 0 });
    });
    [0, 1].forEach((p) => {
      if (poolFlashRefs.current[p]) gsap.set(poolFlashRefs.current[p], { opacity: 0 });
      if (poolWordRefs.current[p]) gsap.set(poolWordRefs.current[p], { opacity: 0 });
      (poolPuffRefs.current[p] || []).forEach((el) => {
        if (el) gsap.set(el, { opacity: 0 });
      });
    });
  }, []);

  useEffect(() => {
    const poster = rootRef.current?.closest("section");
    if (!poster) return;
    posterRef.current = poster;

    const recalc = () => {
      const rect = poster.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const isMobile = rect.width < 640;
      const floor = rect.width >= 640 && rect.width < 900 ? 155 : 121;
      const mobileArtH = Math.max(310, Math.min(rect.width * 1.15, 510));
      const baseFigureHeight = isMobile
        ? mobileArtH
        : Math.max(320, (rect.height - floor - 95) * 1.04);

      const destinations = computeStageDestinations(rect.width, rect.height, baseFigureHeight);
      stageMetricsRef.current = {
        width: rect.width,
        height: rect.height,
        baseFigureHeight,
        destinations,
      };
      setStageDestinations(destinations);

      const activeId = currentDestIdRef.current;
      applyDestinationToCharacter(destinations[activeId] ? activeId : ORIGIN_DESTINATION_ID, true);
    };

    const rafId = window.requestAnimationFrame(recalc);
    const observer = new ResizeObserver(recalc);
    observer.observe(poster);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [applyDestinationToCharacter]);

  // Single authoritative BAMF controller using Implosion → Instant Cut → Expansion timing
  const teleportTo = useCallback(
    (targetId) => {
      if (stateRef.current !== "idle") return;
      const metrics = stageMetricsRef.current;
      const targetDest = metrics.destinations[targetId];
      if (!targetDest || targetId === currentDestIdRef.current) return;

      const nodes = getCharacterNodes();
      if (!nodes?.figureEl) return;

      const originDest =
        metrics.destinations[currentDestIdRef.current] ||
        metrics.destinations[ORIGIN_DESTINATION_ID];

      stateRef.current = "disappearing";
      setIsBusy(true);
      setAnnouncement(`Teleporting to ${targetDest.label}`);

      const reduced = prefersReducedMotion();
      clearTemporaryEffects();

      if (reduced) {
        const tl = gsap.timeline({
          onComplete: () => {
            activeTimelineRef.current = null;
            stateRef.current = "idle";
            setIsBusy(false);
            setAnnouncement(`Arrived at ${targetDest.label}`);
          },
        });
        activeTimelineRef.current = tl;
        tl.to(nodes.figureEl, { opacity: 0, duration: 0.08 }, 0);
        tl.call(() => applyDestinationToCharacter(targetId, false), null, 0.09);
        tl.to(nodes.figureEl, { opacity: 1, duration: 0.12 }, 0.1);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          activeTimelineRef.current = null;
          stateRef.current = "idle";
          setIsBusy(false);
          setAnnouncement(`Arrived at ${targetDest.label}`);
        },
      });
      activeTimelineRef.current = tl;

      // 0–140ms: Dimensional Implosion (inward collapse + conceal)
      tl.call(() => triggerTypographyPulse("out", 140), null, 0);
      reactRift(tl, 0, "implosion", 1.0);
      schedulePoolBurst(tl, 0, originDest, 0.0, {
        variant: "implosion",
        intensity: 0.96,
        showWord: true,
        rotOffset: Math.round((originDest?.x || 100) % 90),
      });
      spawnAfterimage(tl, originDest, 0.05, 0.24);
      tl.to(nodes.figureEl, { opacity: 0, duration: 0.075, ease: "power2.in" }, 0.06);

      // 140–160ms: Instantaneous displacement while concealed
      tl.call(
        () => {
          stateRef.current = "displaced";
          triggerTypographyPulse("cut", 90);
          applyDestinationToCharacter(targetId, false);
        },
        null,
        0.145
      );

      // 160–280ms (+ residual smoke): Dimensional Expansion + ground disturbance + reveal
      tl.call(
        () => {
          stateRef.current = "reappearing";
          triggerTypographyPulse("in", 180);
        },
        null,
        0.165
      );
      reactRift(tl, 0.16, "expansion", 1.0);
      schedulePoolBurst(tl, 1, targetDest, 0.16, {
        variant: "expansion",
        intensity: 1.0,
        showWord: false,
        fadeOutDur: 0.56,
        rotOffset: Math.round((targetDest.x || 200) % 140),
      });
      triggerGroundDisturbance(tl, targetDest, 0.165);
      tl.to(nodes.figureEl, { opacity: 1, duration: 0.11, ease: "power2.out" }, 0.19);
    },
    [
      applyDestinationToCharacter,
      clearTemporaryEffects,
      getCharacterNodes,
      reactRift,
      schedulePoolBurst,
      spawnAfterimage,
      triggerGroundDisturbance,
      triggerTypographyPulse,
    ]
  );

  const cancelOrRecover = useCallback(() => {
    if (stateRef.current !== "idle") {
      clearTemporaryEffects();
      applyDestinationToCharacter(ORIGIN_DESTINATION_ID, true);
      stateRef.current = "idle";
      setIsBusy(false);
      setAnnouncement("Teleportation cancelled. Restored to cathedral floor.");
    }
  }, [applyDestinationToCharacter, clearTemporaryEffects]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && stateRef.current !== "idle") {
        e.stopPropagation();
        cancelOrRecover();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cancelOrRecover]);

  // Refined "Out of the Shadows" entrance + restrained ambient rift drift
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const smokeEls = smokeRefs.current.slice();
    const moteEls = moteRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (riftAbyssRef.current) {
        entranceTl.fromTo(
          riftAbyssRef.current,
          { opacity: 0, scaleX: 0.44, scaleY: 0.88 },
          { opacity: 0.92, scaleX: 1, scaleY: 1, duration: 0.42 },
          0.08
        );
      }

      smokeEls.forEach((el, idx) => {
        if (!el) return;
        entranceTl.fromTo(
          el,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.56 },
          0.12 + idx * 0.08
        );
      });

      // Charcoal outward BAMF arrival burst sized proportionally
      const entranceAnchor = poolAnchorRefs.current[0];
      const entrancePuffs = (poolPuffRefs.current[0] || []).filter(Boolean);
      const entranceFlash = poolFlashRefs.current[0];
      const metrics = stageMetricsRef.current;
      const figH = metrics.baseFigureHeight || 460;
      if (entranceAnchor) {
        entranceTl.set(
          entranceAnchor,
          {
            width: `${figH * (899 / 1083) * 1.24}px`,
            height: `${figH * 1.04}px`,
          },
          0.26
        );
      }
      if (entranceFlash) {
        entranceTl.fromTo(
          entranceFlash,
          { opacity: 0, scale: 0.34 },
          { opacity: 0.62, scale: 0.98, duration: 0.12, ease: "power2.out" },
          0.26
        );
        entranceTl.to(entranceFlash, { opacity: 0, scale: 1.2, duration: 0.44, ease: "power2.out" }, 0.38);
      }
      entrancePuffs.forEach((el, idx) => {
        const cfg = [
          { r0: -14, r1: 14, s1: 1.04, s2: 1.22, peak: 0.86, d: 0 },
          { r0: 122, r1: 152, s1: 0.98, s2: 1.18, peak: 0.74, d: 0.04 },
          { r0: -92, r1: -62, s1: 1.08, s2: 1.26, peak: 0.6, d: 0.07 },
        ][idx];
        if (!cfg) return;
        entranceTl.fromTo(
          el,
          { opacity: 0, scale: 0.32, rotation: cfg.r0 },
          { opacity: cfg.peak, scale: cfg.s1, rotation: (cfg.r0 + cfg.r1) * 0.5, duration: 0.18, ease: "power3.out" },
          0.26 + cfg.d
        );
        entranceTl.to(
          el,
          { opacity: 0, scale: cfg.s2, rotation: cfg.r1, duration: 0.64, ease: "power2.out" },
          0.44 + cfg.d
        );
      });

      const ambientTweens = [];

      smokeEls.forEach((el, idx) => {
        if (!el) return;
        ambientTweens.push(
          gsap.to(el, {
            x: idx % 2 === 0 ? 9 : -8,
            y: idx % 2 === 0 ? -8 : 7,
            rotation: idx % 2 === 0 ? 4 : -4,
            duration: 10.5 + idx * 2.5,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          })
        );
      });

      if (riftGlowRef.current) {
        ambientTweens.push(
          gsap.fromTo(
            riftGlowRef.current,
            { opacity: 0.3, scale: 0.96 },
            { opacity: 0.62, scale: 1.04, duration: 4.8, ease: "sine.inOut", repeat: -1, yoyo: true }
          )
        );
      }

      moteEls.forEach((el, idx) => {
        if (!el) return;
        const m = MOTES[idx];
        if (!m) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.12, x: 0, y: 0 },
            {
              opacity: m.gold ? 0.5 : 0.56,
              x: m.dx,
              y: m.dy,
              duration: m.dur,
              delay: m.delay,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      });

      const syncVisibility = () => {
        const paused = document.hidden;
        entranceTl.paused(paused);
        ambientTweens.forEach((tw) => tw.paused(paused));
        if (activeTimelineRef.current) activeTimelineRef.current.paused(paused);
      };
      document.addEventListener("visibilitychange", syncVisibility);

      return () => {
        document.removeEventListener("visibilitychange", syncVisibility);
        entranceTl.kill();
        ambientTweens.forEach((tw) => tw.kill());
      };
    });

    return () => {
      media.revert();
      clearTemporaryEffects();
    };
  }, [clearTemporaryEffects]);

  return (
    <div ref={rootRef} className={styles.wrapper}>
      {/* THE OTHER DIMENSION — deep irregular rupture behind Nightcrawler */}
      <div className={styles.riftLayer} aria-hidden="true">
        <div className={styles.riftAnchor} data-depth="-3">
          <div ref={riftAbyssRef} className={styles.riftAbyss} />
          <div className={styles.moonBacklight} />
          <div ref={riftGlowRef} className={styles.riftGlowPulse} />

          {[styles.riftSmokeA, styles.riftSmokeB].map((variantClass, idx) => (
            <div key={`rift-smoke-${idx}`} className={styles.riftSmokeSlot}>
              <div
                ref={(el) => {
                  smokeRefs.current[idx] = el;
                }}
                className={styles.riftSmokeInner}
              >
                <Image
                  src={RIFT_SMOKE_SRC}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 88vw, 46vw"
                  className={`${styles.riftSmokeImg} ${variantClass}`}
                />
              </div>
            </div>
          ))}
        </div>

        <div className={styles.moonMist} />
        <div ref={groundShadowRef} className={styles.groundShadow} />
        <div ref={groundDisturbRef} className={styles.groundDisturbance} />

        <div className={styles.motes}>
          {MOTES.map((m, idx) => {
            const visibilityClass =
              idx >= 14
                ? styles.moteTabletHide
                : idx >= 8
                  ? styles.moteMobileHide
                  : "";
            return (
              <span
                key={`nc-mote-${idx}`}
                ref={(el) => {
                  moteRefs.current[idx] = el;
                }}
                className={`${styles.mote} ${m.gold ? styles.moteGold : styles.moteIndigo} ${visibilityClass}`}
                style={{
                  left: `${m.x}%`,
                  top: `${m.y}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Bounded pool of 3 masked Shadow Echo afterimages */}
      <div className={styles.afterimageLayer} aria-hidden="true">
        {[0, 1, 2].map((slot) => (
          <div
            key={`nc-after-${slot}`}
            ref={(el) => {
              afterimageRefs.current[slot] = el;
            }}
            className={styles.afterimageSlot}
          >
            <Image
              src={RENDER_SRC}
              alt=""
              fill
              sizes="(max-width: 639px) 54vw, 28vw"
              className={styles.afterimageImg}
            />
          </div>
        ))}
      </div>

      {/* Pooled Origin (0) & Destination (1) charcoal BAMF smoke bursts */}
      <div className={styles.bamfLayer} aria-hidden="true">
        {[0, 1].map((poolIdx) => (
          <div
            key={`bamf-pool-${poolIdx}`}
            ref={(el) => {
              poolAnchorRefs.current[poolIdx] = el;
            }}
            className={styles.bamfAnchor}
          >
            <div
              ref={(el) => {
                poolFlashRefs.current[poolIdx] = el;
              }}
              className={styles.bamfFlash}
            />
            {[
              styles.bamfPuffImg,
              `${styles.bamfPuffImg} ${styles.bamfPuffB}`,
              `${styles.bamfPuffImg} ${styles.bamfPuffC}`,
            ].map((imgClass, puffIdx) => (
              <div
                key={`bamf-puff-${poolIdx}-${puffIdx}`}
                ref={(el) => {
                  poolPuffRefs.current[poolIdx][puffIdx] = el;
                }}
                className={styles.bamfPuff}
              >
                <Image
                  src={BAMF_SMOKE_SRC}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 78vw, 34vw"
                  className={imgClass}
                />
              </div>
            ))}
            <span
              ref={(el) => {
                poolWordRefs.current[poolIdx] = el;
              }}
              className={styles.bamfWord}
            >
              BAMF
            </span>
          </div>
        ))}
      </div>

      {/* SHADOW ANCHORS — irregular dimensional disturbances */}
      <div className={styles.echoLayer} role="group" aria-label="Shadow Anchor teleportation destinations">
        {availableDestinationList.map((dest) => {
          const isCurrent = dest.id === currentDestId;
          const labelText = dest.isOrigin
            ? dest.ariaLabel
            : isCurrent
              ? `Current position: ${dest.label}`
              : dest.ariaLabel;

          return (
            <button
              key={dest.id}
              type="button"
              style={{ left: `${dest.x}px`, top: `${dest.y}px` }}
              className={`${styles.echoButton} ${isCurrent ? styles.echoCurrent : ""}`}
              aria-label={labelText}
              disabled={isBusy || isCurrent}
              onClick={() => teleportTo(dest.id)}
            >
              <span className={styles.echoMist} aria-hidden="true" />
              <span className={styles.echoSliver} aria-hidden="true" />
              <span className={styles.echoReflect} aria-hidden="true" />
              <span className={styles.echoLabel} aria-hidden="true">
                {dest.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
