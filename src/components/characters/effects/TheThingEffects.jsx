"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import styles from "./TheThingEffects.module.css";

const MAX_DEBRIS = 28;
const MAX_IMPACT_SITES = 6;
const SEGMENT_COUNT = 12;

// Centralized strength configuration driving physics, VFX, and damage.
const ATTACK_TIERS = {
  normal: {
    key: "normal",
    label: "Normal Smash",
    minCharge: 0,
    damage: 10,
    jumpY: -76,
    shockScale: 1.7,
    dustScale: 1.25,
    debrisCount: 10,
    shakePx: 3,
    emblemHits: 0,
    reaction: "That barely counts.",
  },
  heavy: {
    key: "heavy",
    label: "Heavy Smash",
    minCharge: 31,
    damage: 20,
    jumpY: -112,
    shockScale: 2.15,
    dustScale: 1.5,
    debrisCount: 16,
    shakePx: 6,
    emblemHits: 1,
    reaction: "Not bad, huh?",
  },
  seismic: {
    key: "seismic",
    label: "Seismic Smash",
    minCharge: 60,
    damage: 30,
    jumpY: -144,
    shockScale: 2.6,
    dustScale: 1.75,
    debrisCount: 22,
    shakePx: 9,
    emblemHits: 2,
    reaction: "Now we're talking.",
  },
  titan: {
    key: "titan",
    label: "Titan Smash!",
    minCharge: 90,
    damage: 40,
    jumpY: -172,
    shockScale: 3.1,
    dustScale: 2.05,
    debrisCount: 28,
    shakePx: 12,
    emblemHits: 3,
    reaction: "Now that's clobberin'!",
  },
};

function getTierFromCharge(pct) {
  if (pct >= 90) return ATTACK_TIERS.titan;
  if (pct >= 60) return ATTACK_TIERS.seismic;
  if (pct >= 31) return ATTACK_TIERS.heavy;
  return ATTACK_TIERS.normal;
}

// Generate 12 irregular stone ring arc segments around (280, 280).
function buildEmblemSegments() {
  const cx = 280;
  const cy = 280;
  const rInner = 152;
  const rOuter = 192;
  return Array.from({ length: SEGMENT_COUNT }, (_, i) => {
    const a0 = ((i * 360) / SEGMENT_COUNT - 90 + (i % 2 === 0 ? -1.4 : 0.8)) * (Math.PI / 180);
    const a1 = (((i + 1) * 360) / SEGMENT_COUNT - 90 + (i % 2 === 0 ? 1.2 : -0.6)) * (Math.PI / 180);
    const jitter = i % 3 === 0 ? 6 : i % 3 === 1 ? -4 : 2;
    const x1 = cx + Math.cos(a0) * (rOuter + jitter);
    const y1 = cy + Math.sin(a0) * (rOuter + jitter);
    const x2 = cx + Math.cos(a1) * (rOuter - jitter * 0.5);
    const y2 = cy + Math.sin(a1) * (rOuter - jitter * 0.5);
    const x3 = cx + Math.cos(a1) * rInner;
    const y3 = cy + Math.sin(a1) * rInner;
    const x4 = cx + Math.cos(a0) * rInner;
    const y4 = cy + Math.sin(a0) * rInner;
    const mx = cx + Math.cos((a0 + a1) * 0.5) * (rInner + 18);
    const my = cy + Math.sin((a0 + a1) * 0.5) * (rInner + 18);
    return {
      id: i,
      d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} L ${x4.toFixed(1)} ${y4.toFixed(1)} Z`,
      crackD: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${mx.toFixed(1)} ${my.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)}`,
    };
  });
}

export default function TheThingEffects() {
  // Single source of truth for transient phase: idle | charging | attacking | restoring
  const [phase, setPhase] = useState("idle");
  const [damage, setDamage] = useState(0);
  const [emblemStates, setEmblemStates] = useState(() => Array(SEGMENT_COUNT).fill(0));
  const [impactSites, setImpactSites] = useState([]); // [{ id, xPct, bottomPx, strength }]
  const [impactBanner, setImpactBanner] = useState(null);
  const [reaction, setReaction] = useState(null);
  const [maxReached, setMaxReached] = useState(false);

  const segments = useMemo(() => buildEmblemSegments(), []);

  const wrapperRef = useRef(null);
  const shadowRef = useRef(null);
  const shockwaveRef = useRef(null);
  const dustRef = useRef(null);
  const powerFillRef = useRef(null);
  const powerPctRef = useRef(null);
  const powerTierRef = useRef(null);
  const debrisRefs = useRef([]);

  const chargeProxyRef = useRef({ value: 0 });
  const chargeTweenRef = useRef(null);
  const attackTlRef = useRef(null);
  const restoreTlRef = useRef(null);
  const reactionTimerRef = useRef(null);
  const bannerTimerRef = useRef(null);
  const phaseRef = useRef("idle");
  const damageRef = useRef(0);
  const attackCountRef = useRef(0);
  const brokeEmblemRef = useRef(false);
  const announcedMaxRef = useRef(false);
  const mountedRef = useRef(true);
  const keyChargingRef = useRef(false);
  const pointerDownRef = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    damageRef.current = damage;
  }, [damage]);

  const showReaction = useCallback((text, ms = 2800) => {
    if (!mountedRef.current) return;
    setReaction(text);
    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setReaction(null);
    }, ms);
  }, []);

  const showBanner = useCallback((text) => {
    if (!mountedRef.current) return;
    setImpactBanner(text);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setImpactBanner(null);
    }, 1150);
  }, []);

  const updatePowerUI = useCallback((pct) => {
    const clamped = Math.max(0, Math.min(100, pct));
    const tier = getTierFromCharge(clamped);
    if (powerFillRef.current) powerFillRef.current.style.transform = `scaleX(${(clamped / 100).toFixed(3)})`;
    if (powerPctRef.current) powerPctRef.current.textContent = `${Math.round(clamped)}%`;
    if (powerTierRef.current) powerTierRef.current.textContent = tier.label;
  }, []);

  // Stamp/merge bounded spatial fracture site at actual impact coordinate.
  const recordImpactSite = useCallback((xPct, bottomPx, strength) => {
    setImpactSites((prev) => {
      const nearIdx = prev.findIndex((s) => Math.abs(s.xPct - xPct) < 7);
      if (nearIdx !== -1) {
        const copy = [...prev];
        copy[nearIdx] = {
          ...copy[nearIdx],
          strength: Math.min(3, copy[nearIdx].strength + strength),
        };
        return copy;
      }
      const next = [...prev, { id: Date.now() + Math.random(), xPct, bottomPx, strength }];
      return next.length > MAX_IMPACT_SITES ? next.slice(next.length - MAX_IMPACT_SITES) : next;
    });
  }, []);

  // Shared emblem damage mutator used by BOTH direct stone clicks and seismic attacks.
  const damageEmblemSegments = useCallback(
    (indices) => {
      if (!indices.length) return 0;
      let addedDamage = 0;
      let newlyBroken = false;
      setEmblemStates((prev) => {
        const next = [...prev];
        for (const idx of indices) {
          if (idx < 0 || idx >= SEGMENT_COUNT) continue;
          if (next[idx] >= 3) continue;
          next[idx] += 1;
          addedDamage += next[idx];
          if (next[idx] === 3) newlyBroken = true;
        }
        return next;
      });
      if (newlyBroken && !brokeEmblemRef.current) {
        brokeEmblemRef.current = true;
        showReaction("Reed's not gonna like that.");
      }
      return addedDamage;
    },
    [showReaction]
  );

  const handleSegmentClick = useCallback(
    (segId, event) => {
      event.stopPropagation();
      if (phaseRef.current !== "idle") return;
      const added = damageEmblemSegments([segId]);
      if (added > 0) {
        const section = wrapperRef.current?.closest("section");
        setDamage((prev) => {
          const next = Math.min(100, prev + added);
          if (section) section.style.setProperty("--stone-damage", (next / 100).toFixed(2));
          if (next === 100 && !announcedMaxRef.current) {
            announcedMaxRef.current = true;
            showReaction("Reed's gonna make me pay for that.", 3600);
          }
          return next;
        });
      }
    },
    [damageEmblemSegments, showReaction]
  );

  const triggerImpactVFX = useCallback((section, tier, landXPct, landBottomPx) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const shockwave = shockwaveRef.current;
    const dust = dustRef.current;
    const stageRect = section.getBoundingClientRect();
    const originX = (landXPct / 100) * stageRect.width;
    const originY = stageRect.height - landBottomPx;

    if (shockwave) {
      shockwave.style.left = `${landXPct}%`;
      shockwave.style.bottom = `${landBottomPx}px`;
      gsap.killTweensOf(shockwave);
      gsap.fromTo(
        shockwave,
        { opacity: reduced ? 0.52 : 0.92, scale: reduced ? 1 : 0.2 },
        {
          opacity: 0,
          scale: reduced ? 1.1 : tier.shockScale * (isMobile ? 0.72 : 1),
          duration: reduced ? 0.42 : 0.85,
          ease: "power2.out",
        }
      );
    }

    if (dust) {
      dust.style.left = `${landXPct}%`;
      dust.style.bottom = `${landBottomPx}px`;
      gsap.killTweensOf(dust);
      gsap.fromTo(
        dust,
        { opacity: 0.9, scale: 0.38, y: 0 },
        {
          opacity: 0,
          scale: tier.dustScale * (isMobile ? 0.76 : 1),
          y: -30,
          duration: reduced ? 0.45 : 1.05,
          ease: "power2.out",
        }
      );
    }

    if (!reduced) {
      const shakeTargets = section.querySelectorAll("[data-env], [data-word]");
      gsap.fromTo(
        shakeTargets,
        { y: 0 },
        { y: tier.shakePx, duration: 0.06, ease: "power2.out", yoyo: true, repeat: 3, clearProps: "y" }
      );
      if (wrapperRef.current) {
        gsap.fromTo(
          wrapperRef.current,
          { y: 0 },
          { y: tier.shakePx, duration: 0.06, ease: "power2.out", yoyo: true, repeat: 3, clearProps: "y" }
        );
      }

      const count = isMobile ? Math.min(12, Math.ceil(tier.debrisCount * 0.55)) : tier.debrisCount;
      debrisRefs.current.slice(0, count).forEach((el, i) => {
        if (!el) return;
        const spread = (i % 2 === 0 ? 1 : -1) * (36 + ((i * 21) % 210));
        const peakY = -(54 + ((i * 25) % 140)) * (0.85 + tier.shakePx * 0.03);
        const rot = (i % 2 === 0 ? 1 : -1) * (140 + ((i * 39) % 280));
        const size = 6 + (i % 5) * 3;
        el.style.width = `${size}px`;
        el.style.height = `${Math.round(size * 0.78)}px`;

        gsap.killTweensOf(el);
        const dtl = gsap.timeline();
        dtl
          .set(el, { x: originX, y: originY, rotation: 0, opacity: 1 })
          .to(el, { x: originX + spread * 0.65, y: originY + peakY, rotation: rot * 0.5, duration: 0.34, ease: "power2.out" })
          .to(el, { x: originX + spread, y: originY + 34, rotation: rot, opacity: 0, duration: 0.48, ease: "power2.in" });
      });
    }
  }, []);

  const executeAttack = useCallback(
    (finalCharge) => {
      const section = wrapperRef.current?.closest("section");
      if (!section) return;
      const tier = getTierFromCharge(finalCharge);
      const standEl = section.querySelector("[data-thing-stand]");
      const smashEl = section.querySelector("[data-thing-smash]");
      const shadow = shadowRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isMobile = window.matchMedia("(max-width: 639px)").matches;
      const stageRect = section.getBoundingClientRect();

      const defaultXPct = isMobile ? 66 : 69;
      const defaultBottomPx = isMobile ? 70 : 121;
      const landXPct = defaultXPct;
      const landBottomPx = defaultBottomPx;
      const deltaX = 0;
      const jumpY = isMobile ? Math.round(tier.jumpY * 0.62) : tier.jumpY;

      if (attackTlRef.current) attackTlRef.current.kill();
      setPhase("attacking");
      setMaxReached(false);

      const onImpactFrame = () => {
        if (!mountedRef.current) return;
        attackCountRef.current += 1;
        recordImpactSite(landXPct, landBottomPx, tier.key === "titan" ? 2 : 1);
        triggerImpactVFX(section, tier, landXPct, landBottomPx);
        showBanner(tier.label);

        if (tier.emblemHits > 0) {
          const candidates = [];
          for (let i = 0; i < SEGMENT_COUNT; i += 1) {
            if (emblemStates[i] < 3) candidates.push(i);
          }
          const picked = candidates.slice(0, tier.emblemHits);
          damageEmblemSegments(picked);
        }

        setDamage((prev) => {
          const next = Math.min(100, prev + tier.damage);
          section.style.setProperty("--stone-damage", (next / 100).toFixed(2));
          if (next === 100 && !announcedMaxRef.current) {
            announcedMaxRef.current = true;
            showReaction("Reed's gonna make me pay for that.", 3600);
          } else if (tier.key === "titan") {
            showReaction(tier.reaction, 2800);
          } else if (attackCountRef.current === 1) {
            showReaction("Just getting warmed up.", 2600);
          } else {
            showReaction(tier.reaction, 2400);
          }
          return next;
        });
      };

      const tl = gsap.timeline({
        onComplete: () => {
          if (!mountedRef.current) return;
          chargeProxyRef.current.value = 0;
          updatePowerUI(0);
          setPhase("idle");
          attackTlRef.current = null;
        },
      });
      attackTlRef.current = tl;

      if (reduced || !standEl || !smashEl) {
        tl.add(onImpactFrame, "+=0.18").to({}, { duration: 0.45 });
        return;
      }

      // Launch from rest -> parabolic arc to selected target -> gravity slam -> return under dust.
      tl.to(standEl, { y: 12, scaleY: 0.96, duration: 0.14, ease: "power2.out" })
        .to(shadow || {}, { scaleX: 1.12, opacity: 0.95, duration: 0.14 }, "<")
        .to(standEl, { y: jumpY * 0.48, x: deltaX * 0.3, scaleY: 1, duration: 0.18, ease: "power2.in" })
        .set(standEl, { opacity: 0, x: 0, y: 0 })
        .fromTo(
          smashEl,
          { opacity: 1, x: deltaX * 0.35, y: jumpY * 0.56, scale: 0.98 },
          { x: deltaX * 0.85, y: jumpY, scale: 1.03, duration: 0.18, ease: "power2.out" }
        )
        .to(shadow || {}, { x: deltaX * 0.85, scaleX: 0.54, opacity: 0.4, duration: 0.24 }, "-=0.22")
        .to(smashEl, { y: jumpY - 6, duration: 0.16, ease: "sine.inOut" })
        .to(smashEl, { x: deltaX, y: 10, scale: 1.02, duration: 0.22, ease: "power3.in" })
        .to(shadow || {}, { x: deltaX, scaleX: 1.26, opacity: 1, duration: 0.22, ease: "power3.in" }, "<")
        .add(onImpactFrame)
        .set(smashEl, { opacity: 0, x: 0, y: 0, scale: 1 })
        .fromTo(
          standEl,
          { opacity: 1, x: deltaX, y: 10, scaleY: 0.97 },
          { x: 0, y: 0, scaleY: 1, duration: 0.44, ease: "power3.out" }
        )
        .to(shadow || {}, { x: 0, scaleX: 1, opacity: 0.88, duration: 0.44, ease: "power2.out" }, "<");
    },
    [
      damageEmblemSegments,
      emblemStates,
      recordImpactSite,
      showBanner,
      showReaction,
      triggerImpactVFX,
      updatePowerUI,
    ]
  );

  const cancelCharging = useCallback(() => {
    if (chargeTweenRef.current) {
      chargeTweenRef.current.kill();
      chargeTweenRef.current = null;
    }
    chargeProxyRef.current.value = 0;
    updatePowerUI(0);
    setMaxReached(false);
    pointerDownRef.current = false;
    keyChargingRef.current = false;
    if (phaseRef.current === "charging") setPhase("idle");
  }, [updatePowerUI]);

  const startCharging = useCallback(() => {
    if (phaseRef.current !== "idle") return;
    setPhase("charging");
    setMaxReached(false);
    chargeProxyRef.current.value = 8;
    updatePowerUI(8);

    if (chargeTweenRef.current) chargeTweenRef.current.kill();
    chargeTweenRef.current = gsap.to(chargeProxyRef.current, {
      value: 100,
      duration: 1.5,
      ease: "none",
      onUpdate: () => updatePowerUI(chargeProxyRef.current.value),
      onComplete: () => {
        updatePowerUI(100);
        setMaxReached(true);
        chargeTweenRef.current = null;
      },
    });
  }, [updatePowerUI]);

  const releaseCharging = useCallback(() => {
    if (phaseRef.current !== "charging") return;
    const pct = chargeProxyRef.current.value;
    if (chargeTweenRef.current) {
      chargeTweenRef.current.kill();
      chargeTweenRef.current = null;
    }
    pointerDownRef.current = false;
    keyChargingRef.current = false;
    executeAttack(pct);
  }, [executeAttack]);

  const handleRestore = useCallback(() => {
    if (phaseRef.current !== "idle") return;
    const section = wrapperRef.current?.closest("section");
    if (restoreTlRef.current) restoreTlRef.current.kill();
    setPhase("restoring");
    setReaction(null);
    setImpactBanner(null);

    const tl = gsap.timeline({
      onComplete: () => {
        if (!mountedRef.current) return;
        setDamage(0);
        setEmblemStates(Array(SEGMENT_COUNT).fill(0));
        setImpactSites([]);
        announcedMaxRef.current = false;
        brokeEmblemRef.current = false;
        if (section) section.style.setProperty("--stone-damage", "0");
        setPhase("idle");
        showReaction("Good as new. Almost.", 2400);
        restoreTlRef.current = null;
      },
    });
    restoreTlRef.current = tl;
    tl.to({}, { duration: 0.6 });
  }, [showReaction]);

  // Global keyboard Escape + window blur safety cancellation.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && phaseRef.current === "charging") cancelCharging();
    };
    const onBlur = () => {
      if (phaseRef.current === "charging") cancelCharging();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", onBlur);
    };
  }, [cancelCharging]);

  // Full cleanup on unmount / character switch.
  useEffect(() => {
    mountedRef.current = true;
    const section = wrapperRef.current?.closest("section");
    const debris = debrisRefs.current;
    const shockwave = shockwaveRef.current;
    const dust = dustRef.current;
    if (section) section.style.setProperty("--stone-damage", "0");

    return () => {
      mountedRef.current = false;
      if (chargeTweenRef.current) chargeTweenRef.current.kill();
      if (attackTlRef.current) attackTlRef.current.kill();
      if (restoreTlRef.current) restoreTlRef.current.kill();
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      debris.forEach((el) => el && gsap.killTweensOf(el));
      if (shockwave) gsap.killTweensOf(shockwave);
      if (dust) gsap.killTweensOf(dust);
      if (section) section.style.removeProperty("--stone-damage");
    };
  }, []);

  const hasChanges = damage > 0 || impactSites.length > 0;

  let buttonText = "It’s Clobberin’ Time!";
  if (phase === "charging") buttonText = maxReached ? "Titan Smash Ready" : "Building Power...";
  else if (phase === "attacking") buttonText = "Clobberin’ Time!";
  else if (phase === "restoring") buttonText = "Restoring...";

  return (
    <>
      <div
        ref={wrapperRef}
        data-depth="4"
        className={styles.wrapper}
      >
        <div ref={shadowRef} className={styles.contactShadow} />

        {/* Monumental destructible carved-stone Fantastic Four '4' emblem */}
        <div className={styles.emblemLayer}>
          <svg
            viewBox="0 0 560 560"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={styles.emblemSvg}
            aria-label="Destructible stone Fantastic Four emblem"
          >
            <defs>
              <linearGradient id="tt-stone-face" x1="120" y1="80" x2="440" y2="480" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6D5C4E" />
                <stop offset="48%" stopColor="#3B312B" />
                <stop offset="100%" stopColor="#1C1714" />
              </linearGradient>
              <linearGradient id="tt-stone-rim" x1="120" y1="80" x2="440" y2="480" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D6C3A5" />
                <stop offset="50%" stopColor="#9A6136" />
                <stop offset="100%" stopColor="#292524" />
              </linearGradient>
              <filter id="tt-stone-grain" x="-8%" y="-8%" width="116%" height="116%">
                <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="11" result="n" />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.7  0 0 0 0 0.56  0 0 0 0 0.42  0 0 0 0.16 0"
                  in="n"
                  result="tint"
                />
                <feComposite operator="atop" in="tint" in2="SourceGraphic" />
              </filter>
            </defs>

            {/* Recessed dark cavity revealed beneath broken stone wedges */}
            <circle cx="280" cy="280" r="186" fill="#171310" fillOpacity="0.62" />

            {/* 12 interactive irregular outer stone segments */}
            <g filter="url(#tt-stone-grain)">
              {segments.map((seg) => {
                const st = emblemStates[seg.id];
                const isBroken = st >= 3;
                return (
                  <g
                    key={seg.id}
                    className={`${styles.stoneSegment} ${isBroken ? styles.stoneSegmentBroken : ""} ${
                      phase !== "idle" ? styles.stoneSegmentDisabled : ""
                    }`}
                    onClick={(e) => handleSegmentClick(seg.id, e)}
                    role="button"
                    tabIndex={phase === "idle" && !isBroken ? 0 : -1}
                    aria-label={`Stone emblem section ${seg.id + 1}, ${
                      st === 0 ? "intact" : st === 1 ? "cracked" : st === 2 ? "heavily fractured" : "broken"
                    }`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSegmentClick(seg.id, e);
                      }
                    }}
                  >
                    <path
                      d={seg.d}
                      fill={st === 2 ? "#4A3B31" : "url(#tt-stone-rim)"}
                      stroke="#1C1714"
                      strokeWidth="2.5"
                    />
                    {st >= 1 && (
                      <path
                        d={seg.crackD}
                        stroke="#0D0907"
                        strokeWidth={st >= 2 ? 4.5 : 2.6}
                        strokeLinejoin="bevel"
                      />
                    )}
                  </g>
                );
              })}

              {/* Central stone plate keeping the '4' crisp & recognizable */}
              <circle cx="280" cy="280" r="150" fill="url(#tt-stone-face)" stroke="#171310" strokeWidth="4" />
              <path
                d="M312 174 L340 174 L340 296 L366 296 L366 324 L340 324 L340 384 L306 384 L306 324 L204 324 L204 296 L290 174 Z M304 214 L242 296 L304 296 Z"
                fill="#292524"
                stroke="#D6C3A5"
                strokeWidth="3.5"
                strokeOpacity="0.62"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Bounded spatial ground fracture networks */}
      <div aria-hidden="true" className={styles.spatialFractures}>
        {impactSites.map((site) => (
          <svg
            key={site.id}
            viewBox="0 0 320 92"
            fill="none"
            className={styles.fractureSite}
            style={{ left: `${site.xPct}%`, bottom: `${site.bottomPx}px` }}
          >
            <path d="M160 46 L104 34 L62 46" stroke="#0C0907" strokeWidth={3 + site.strength} strokeLinejoin="bevel" />
            <path d="M160 46 L218 36 L264 52" stroke="#0C0907" strokeWidth={3 + site.strength} strokeLinejoin="bevel" />
            <path d="M160 46 L132 72 L90 80" stroke="#0C0907" strokeWidth={2.5 + site.strength} strokeLinejoin="bevel" />
            {site.strength >= 2 && (
              <>
                <path d="M160 46 L196 74 L244 82" stroke="#0C0907" strokeWidth="4" strokeLinejoin="bevel" />
                <path d="M104 34 L82 14" stroke="#0C0907" strokeWidth="2.8" strokeLinejoin="bevel" />
                <path d="M218 36 L246 16" stroke="#D6C3A5" strokeWidth="1.2" opacity="0.55" />
              </>
            )}
          </svg>
        ))}
      </div>

      {/* Stage-wide shockwave, dust & ballistic concrete debris */}
      <div aria-hidden="true" className={styles.impactStage}>
        <div ref={shockwaveRef} className={styles.shockwave} />
        <div ref={dustRef} className={styles.dustCloud} />
        {Array.from({ length: MAX_DEBRIS }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              debrisRefs.current[i] = el;
            }}
            className={styles.debris}
          />
        ))}
      </div>

      {impactBanner && (
        <div className={styles.impactBanner} aria-live="polite">
          {impactBanner}
        </div>
      )}

      {reaction && (
        <p className={styles.reaction} role="status">
          “{reaction}”
        </p>
      )}

      {/* Unified physical Seismic Playground controls */}
      <div className={styles.controls}>
        <div className={styles.gaugeGrid}>
          <div className={styles.gaugeBox}>
            <div className={styles.gaugeRow}>
              <span>Smash Power</span>
              <span ref={powerTierRef} className={styles.gaugeVal}>Normal Smash</span>
              <span ref={powerPctRef}>0%</span>
            </div>
            <div className={styles.powerTrack} aria-hidden="true">
              <div ref={powerFillRef} className={styles.powerFill} />
            </div>
          </div>
          <div className={styles.gaugeBox}>
            <div className={styles.gaugeRow}>
              <span>Structural Damage</span>
              <span className={styles.gaugeVal}>{damage}%</span>
            </div>
            <div className={styles.damageSegments} aria-hidden="true">
              <span className={`${styles.damageSeg} ${damage >= 25 ? styles.seg1 : ""}`} />
              <span className={`${styles.damageSeg} ${damage >= 50 ? styles.seg2 : ""}`} />
              <span className={`${styles.damageSeg} ${damage >= 75 ? styles.seg3 : ""}`} />
              <span className={`${styles.damageSeg} ${damage >= 100 ? styles.seg4 : ""}`} />
            </div>
          </div>
        </div>

        <div className={styles.buttonRow}>
          <button
            type="button"
            disabled={phase === "attacking" || phase === "restoring"}
            className={`${styles.clobberBtn} ${phase === "charging" ? styles.clobberBtnCharging : ""}`}
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === "mouse") return;
              pointerDownRef.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              startCharging();
            }}
            onPointerUp={() => {
              if (!pointerDownRef.current) return;
              releaseCharging();
            }}
            onPointerCancel={cancelCharging}
            onLostPointerCapture={() => {
              if (pointerDownRef.current && phaseRef.current === "charging") cancelCharging();
            }}
            onKeyDown={(e) => {
              if (e.repeat) return;
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                keyChargingRef.current = true;
                startCharging();
              }
            }}
            onKeyUp={(e) => {
              if (!keyChargingRef.current) return;
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                releaseCharging();
              }
            }}
          >
            {buttonText}
          </button>

          {hasChanges && (
            <button
              type="button"
              disabled={phase !== "idle"}
              className={styles.secondaryBtn}
              onClick={handleRestore}
            >
              Restore Environment
            </button>
          )}
        </div>

        <span className={styles.subHint}>
          {phase === "charging"
            ? maxReached
              ? "Release to attack"
              : "Hold to charge"
            : "Tap or hold to charge"}
        </span>
      </div>
    </>
  );
}
