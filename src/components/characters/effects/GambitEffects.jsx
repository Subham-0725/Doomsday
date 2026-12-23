"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./GambitEffects.module.css";

// THE KINETIC DECK — asymmetrical organic 5-card arc inside Gambit's right safe zone.
// NOTE: jack.webp (Diamonds), queen.webp (Hearts), and king.webp (Diamonds) currently depict
// non-Spades artwork in the source files; replace those 3 images for a true Spades Royal Flush.
export const ROYAL_FLUSH_CARDS = [
  {
    id: "ten",
    rank: "10",
    label: "Ten of Spades",
    src: "/images/characters/gambit/cards/ten.webp",
    leftPct: 9,
    topPct: 50,
    rot: -18,
    rotY: 16,
    scale: 0.9,
    z: 1,
    floatClass: "floatA",
    delay: "0s",
    dur: "5.8s",
  },
  {
    id: "jack",
    rank: "J",
    label: "Jack of Diamonds (replace with Jack of Spades)",
    src: "/images/characters/gambit/cards/jack.webp",
    leftPct: 26,
    topPct: 24,
    rot: -9,
    rotY: 10,
    scale: 0.94,
    z: 2,
    floatClass: "floatB",
    delay: "-1.3s",
    dur: "4.9s",
  },
  {
    id: "queen",
    rank: "Q",
    label: "Queen of Hearts (replace with Queen of Spades)",
    src: "/images/characters/gambit/cards/queen.webp",
    leftPct: 60,
    topPct: 16,
    rot: 11,
    rotY: -8,
    scale: 0.92,
    z: 2,
    floatClass: "floatC",
    delay: "-2.1s",
    dur: "6.4s",
  },
  {
    id: "king",
    rank: "K",
    label: "King of Diamonds (replace with King of Spades)",
    src: "/images/characters/gambit/cards/king.webp",
    leftPct: 80,
    topPct: 38,
    rot: 19,
    rotY: -15,
    scale: 0.96,
    z: 3,
    floatClass: "floatA",
    delay: "-0.7s",
    dur: "5.3s",
  },
  {
    id: "ace",
    rank: "A",
    label: "Ace of Spades",
    src: "/images/characters/gambit/cards/ace.webp",
    leftPct: 88,
    topPct: 70,
    rot: 25,
    rotY: -19,
    scale: 1.0,
    z: 3,
    floatClass: "floatB",
    delay: "-1.8s",
    dur: "6.1s",
  },
];

const ROYAL_FLUSH_TARGETS = [
  { x: 0.2, y: 0.28 },
  { x: 0.34, y: 0.62 },
  { x: 0.48, y: 0.34 },
  { x: 0.84, y: 0.26 },
  { x: 0.82, y: 0.68 },
];

export default function GambitEffects() {
  const [chargingId, setChargingId] = useState(null);
  const [usedIds, setUsedIds] = useState(() => new Set());
  const [royalFlushActive, setRoyalFlushActive] = useState(false);
  const [aimLine, setAimLine] = useState(null);
  const [banner, setBanner] = useState(null);
  const [hasThrown, setHasThrown] = useState(false);

  const fanRef = useRef(null);
  const posterRef = useRef(null);
  const fxStageRef = useRef(null);
  const cardRefs = useRef({});
  const projRefs = useRef([]);
  const expRefs = useRef([]);

  const chargeProxyRef = useRef({ value: 0 });
  const chargeTweenRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const bannerTimerRef = useRef(null);
  const boomTimerRef = useRef(null);
  const activeCardRef = useRef(null);
  const mountedRef = useRef(true);

  const setPosterChargeVar = useCallback((normalized) => {
    const poster = posterRef.current || fanRef.current?.closest("section");
    if (!poster) return;
    posterRef.current = poster;
    poster.style.setProperty("--gambit-charge", normalized.toFixed(3));
  }, []);

  const triggerHeadingBoom = useCallback((ms = 240) => {
    const poster = posterRef.current || fanRef.current?.closest("section");
    if (!poster) return;
    posterRef.current = poster;
    if (boomTimerRef.current) window.clearTimeout(boomTimerRef.current);
    poster.setAttribute("data-gambit-boom", "1");
    boomTimerRef.current = window.setTimeout(() => {
      poster.removeAttribute("data-gambit-boom");
      boomTimerRef.current = null;
    }, ms);
  }, []);

  const flashBanner = useCallback((text, ms = 1500) => {
    if (!mountedRef.current) return;
    setBanner(text);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setBanner(null);
    }, ms);
  }, []);

  // Dealer's Arrival: snappy staggered opacity entrance (zero empty-background lag)
  // Animates ONLY opacity on [data-rf-card-inner] so .cardSlot geometry stays locked!
  useLayoutEffect(() => {
    const el = fanRef.current;
    if (!el) return;
    posterRef.current = el.closest("section");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-rf-card-inner]",
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.48,
          stagger: { each: 0.06, from: "start" },
          ease: "power2.out",
          delay: 0.06,
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const launchCardProjectile = useCallback(
    (card, poolIdx, fromX, fromY, toX, toY, chargePct, onImpact) => {
      const proj = projRefs.current[poolIdx];
      const exp = expRefs.current[poolIdx];
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const scaleMul = 0.58 + (chargePct / 100) * 0.88;

      const triggerBoom = () => {
        if (!mountedRef.current) return;
        triggerHeadingBoom(240);
        if (exp) {
          gsap.killTweensOf(exp);
          gsap.fromTo(
            exp,
            { x: toX, y: toY, scale: 0.14, opacity: 1 },
            {
              scale: scaleMul * 1.28,
              opacity: 0,
              duration: reduced ? 0.3 : 0.6,
              ease: "power2.out",
            }
          );
        }
        onImpact?.();
      };

      if (reduced || !proj) {
        triggerBoom();
        return;
      }

      const dx = toX - fromX;
      const dy = toY - fromY;
      const dist = Math.hypot(dx, dy);
      const duration = Math.max(0.22, Math.min(0.46, dist / 1550));

      gsap.killTweensOf(proj);
      gsap.fromTo(
        proj,
        { x: fromX, y: fromY, rotation: card.rot, scale: 1, opacity: 1 },
        {
          x: toX,
          y: toY,
          rotation: card.rot + (dx >= 0 ? 540 : -540),
          scale: 0.86,
          opacity: 1,
          duration,
          ease: "power2.out",
          onComplete: () => {
            gsap.set(proj, { opacity: 0 });
            triggerBoom();
          },
        }
      );
    },
    [triggerHeadingBoom]
  );

  const cancelCharging = useCallback(() => {
    if (chargeTweenRef.current) {
      chargeTweenRef.current.kill();
      chargeTweenRef.current = null;
    }
    const active = activeCardRef.current;
    if (active && cardRefs.current[active.id]) {
      cardRefs.current[active.id].style.setProperty("--charge", "0");
    }
    setPosterChargeVar(0);
    chargeProxyRef.current.value = 0;
    activeCardRef.current = null;
    setChargingId(null);
    setAimLine(null);
  }, [setPosterChargeVar]);

  const beginCardCharge = useCallback(
    (card, e) => {
      if (royalFlushActive || activeCardRef.current) return;
      const stageRect = fxStageRef.current?.getBoundingClientRect();
      const cardRect = cardRefs.current[card.id]?.getBoundingClientRect();
      if (!stageRect || !cardRect) return;

      const fx = cardRect.left + cardRect.width / 2 - stageRect.left;
      const fy = cardRect.top + cardRect.height / 2 - stageRect.top;
      startPosRef.current = { x: fx, y: fy };
      activeCardRef.current = card;
      setChargingId(card.id);
      chargeProxyRef.current.value = 18;

      if (cardRefs.current[card.id]) {
        cardRefs.current[card.id].style.setProperty("--charge", "0.18");
      }
      setPosterChargeVar(0.18);

      if (e?.currentTarget?.setPointerCapture && e.pointerId !== undefined) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Safe fallback if synthetic pointer event.
        }
      }

      if (chargeTweenRef.current) chargeTweenRef.current.kill();
      chargeTweenRef.current = gsap.to(chargeProxyRef.current, {
        value: 100,
        duration: 1.5,
        ease: "none",
        onUpdate: () => {
          const norm = chargeProxyRef.current.value / 100;
          if (cardRefs.current[card.id]) {
            cardRefs.current[card.id].style.setProperty("--charge", norm.toFixed(3));
          }
          setPosterChargeVar(norm);
        },
        onComplete: () => {
          chargeTweenRef.current = null;
        },
      });
    },
    [royalFlushActive, setPosterChargeVar]
  );

  const releaseCardThrow = useCallback(
    (card, e) => {
      if (activeCardRef.current?.id !== card.id) return;
      const stageRect = fxStageRef.current?.getBoundingClientRect();
      if (!stageRect) {
        cancelCharging();
        return;
      }

      const finalCharge = chargeProxyRef.current.value;
      const from = startPosRef.current;

      let toX = stageRect.width * 0.34;
      let toY = stageRect.height * 0.38;
      if (e && typeof e.clientX === "number" && typeof e.clientY === "number") {
        const px = e.clientX - stageRect.left;
        const py = e.clientY - stageRect.top;
        if (Math.hypot(px - from.x, py - from.y) > 28) {
          toX = Math.max(40, Math.min(stageRect.width - 40, px));
          toY = Math.max(56, Math.min(stageRect.height - 60, py));
        }
      }

      cancelCharging();
      setHasThrown(true);

      const poolIdx = ROYAL_FLUSH_CARDS.findIndex((c) => c.id === card.id);
      launchCardProjectile(card, Math.max(0, poolIdx), from.x, from.y, toX, toY, finalCharge, () => {
        setUsedIds((prev) => {
          if (prev.has(card.id)) return prev;
          const next = new Set(prev);
          next.add(card.id);
          if (next.size === 5) flashBanner("Royal Flush Ready", 1800);
          return next;
        });
      });
    },
    [cancelCharging, flashBanner, launchCardProjectile]
  );

  const handleRoyalFlush = useCallback(() => {
    if (royalFlushActive || usedIds.size < 5) return;
    const stageRect = fxStageRef.current?.getBoundingClientRect();
    if (!stageRect) return;

    setRoyalFlushActive(true);
    cancelCharging();
    flashBanner("The Final Hand", 1200);
    setPosterChargeVar(1);

    ROYAL_FLUSH_CARDS.forEach((card, i) => {
      window.setTimeout(() => {
        if (!mountedRef.current) return;
        const cRect = cardRefs.current[card.id]?.getBoundingClientRect();
        const fx = cRect ? cRect.left + cRect.width / 2 - stageRect.left : stageRect.width * 0.66;
        const fy = cRect ? cRect.top + cRect.height / 2 - stageRect.top : stageRect.height * 0.4;
        const t = ROYAL_FLUSH_TARGETS[i];
        if (i === 2) flashBanner("Royal Flush!", 1800);
        launchCardProjectile(
          card,
          i,
          fx,
          fy,
          t.x * stageRect.width,
          t.y * stageRect.height,
          100,
          () => {
            if (i === 4 && mountedRef.current) {
              window.setTimeout(() => {
                if (!mountedRef.current) return;
                setPosterChargeVar(0);
                setUsedIds(new Set());
                setRoyalFlushActive(false);
              }, 700);
            }
          }
        );
      }, 240 + i * 155);
    });
  }, [cancelCharging, flashBanner, launchCardProjectile, royalFlushActive, setPosterChargeVar, usedIds.size]);

  useEffect(() => {
    if (!chargingId) return;
    const onMove = (e) => {
      const stageRect = fxStageRef.current?.getBoundingClientRect();
      if (!stageRect) return;
      const from = startPosRef.current;
      const tx = Math.max(40, Math.min(stageRect.width - 40, e.clientX - stageRect.left));
      const ty = Math.max(56, Math.min(stageRect.height - 60, e.clientY - stageRect.top));
      const mx = (from.x + tx) * 0.5;
      const my = Math.min(from.y, ty) - 48;
      setAimLine({
        d: `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`,
        tx,
        ty,
      });
    };
    const onBlur = () => cancelCharging();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", onBlur);
    };
  }, [cancelCharging, chargingId]);

  useEffect(() => {
    mountedRef.current = true;
    const projs = projRefs.current;
    const exps = expRefs.current;
    return () => {
      mountedRef.current = false;
      if (chargeTweenRef.current) chargeTweenRef.current.kill();
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
      if (boomTimerRef.current) window.clearTimeout(boomTimerRef.current);
      posterRef.current?.style.removeProperty("--gambit-charge");
      posterRef.current?.removeAttribute("data-gambit-boom");
      projs.forEach((el) => el && gsap.killTweensOf(el));
      exps.forEach((el) => el && gsap.killTweensOf(el));
    };
  }, []);

  const isRoyalFlushReady = usedIds.size === 5;

  return (
    <>
      <div className={styles.wrapper}>
        <div className={styles.ambientGlow} aria-hidden="true" />

        <div ref={fanRef} className={styles.fanStage}>
          {ROYAL_FLUSH_CARDS.map((card) => {
            const isCharging = chargingId === card.id;
            const isUsed = usedIds.has(card.id);
            const floatCls = styles[card.floatClass] || styles.floatA;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[card.id] = el;
                }}
                style={{
                  left: `${card.leftPct}%`,
                  top: `${card.topPct}%`,
                  zIndex: isCharging ? 12 : card.z,
                  transform: `perspective(900px) rotate(${card.rot}deg) rotateY(${card.rotY}deg) scale(${card.scale})`,
                }}
                className={`${styles.cardSlot} ${isCharging ? styles.cardCharging : ""} ${isUsed ? styles.cardUsed : ""}`}
              >
                <div data-rf-card-inner style={{ width: "100%", height: "100%" }}>
                  <button
                    type="button"
                    disabled={royalFlushActive}
                    aria-label={`${card.label} — hold to charge, drag to aim, release to throw`}
                    className={styles.cardButton}
                    onPointerDown={(e) => {
                      if (e.button !== 0 && e.pointerType === "mouse") return;
                      beginCardCharge(card, e);
                    }}
                    onPointerUp={(e) => releaseCardThrow(card, e)}
                    onPointerCancel={cancelCharging}
                    onKeyDown={(e) => {
                      if (e.repeat) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        beginCardCharge(card, null);
                      } else if (e.key === "Escape") {
                        cancelCharging();
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        releaseCardThrow(card, null);
                      }
                    }}
                  >
                    <div
                      className={`${styles.cardFloatWrap} ${floatCls}`}
                      style={{ animationDelay: card.delay, animationDuration: card.dur }}
                    >
                      <Image
                        src={card.src}
                        alt=""
                        fill
                        sizes="(max-width: 639px) 54px, (max-width: 899px) 68px, 102px"
                        className={styles.cardImg}
                      />
                      <div className={styles.cardSheen} aria-hidden="true" />
                      <div className={styles.cardCoreGlow} aria-hidden="true" />
                      {/* Lightweight irregular SVG internal kinetic fractures */}
                      <svg
                        viewBox="0 0 100 150"
                        fill="none"
                        className={styles.cardVeins}
                        aria-hidden="true"
                      >
                        <path
                          d="M14 26 L38 52 L28 74 L58 96 L46 126"
                          stroke="#F472B6"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                        <path
                          d="M84 34 L62 60 L72 82 L48 104"
                          stroke="#FFF1F7"
                          strokeWidth="1.1"
                          strokeLinecap="round"
                        />
                        <path
                          d="M38 52 L62 60 M28 74 L12 88 M58 96 L86 112"
                          stroke="#DB2777"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                      {isUsed && <span className={styles.usedPip} aria-hidden="true" />}
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div ref={fxStageRef} aria-hidden="true" className={styles.fxStage}>
        {aimLine && (
          <svg className={styles.trajectorySvg} fill="none">
            <path d={aimLine.d} stroke="#F472B6" strokeWidth="2" strokeDasharray="6 6" opacity="0.82" />
            <circle cx={aimLine.tx} cy={aimLine.ty} r="10" stroke="#FFF1F7" strokeWidth="1.5" opacity="0.85" />
          </svg>
        )}

        {ROYAL_FLUSH_CARDS.map((card, i) => (
          <div
            key={`p-${card.id}`}
            ref={(el) => {
              projRefs.current[i] = el;
            }}
            className={styles.projectile}
          >
            <div className={styles.projectileTrail} />
            <div className={styles.projectileCard}>
              <Image src={card.src} alt="" fill sizes="50px" className={styles.cardImg} />
            </div>
          </div>
        ))}

        {ROYAL_FLUSH_CARDS.map((card, i) => (
          <div
            key={`e-${card.id}`}
            ref={(el) => {
              expRefs.current[i] = el;
            }}
            className={styles.explosion}
          >
            <div className={styles.explosionCore} />
            <div className={styles.explosionRing} />
            <svg viewBox="0 0 120 120" fill="none" className={styles.explosionSparks}>
              <polygon points="60,2 64,22 57,24" fill="#FFF1F7" opacity="0.9" />
              <polygon points="60,118 63,98 56,96" fill="#F472B6" opacity="0.85" />
              <polygon points="4,60 24,57 22,64" fill="#DB2777" opacity="0.85" />
              <polygon points="116,60 96,63 98,56" fill="#FFF1F7" opacity="0.88" />
              <line x1="18" y1="20" x2="35" y2="36" stroke="#F472B6" strokeWidth="1.9" strokeLinecap="round" />
              <line x1="86" y1="84" x2="104" y2="102" stroke="#9333EA" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="102" y1="18" x2="84" y2="36" stroke="#FFF1F7" strokeWidth="1.7" strokeLinecap="round" />
              <line x1="36" y1="84" x2="18" y2="102" stroke="#DB2777" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
        ))}
      </div>

      {banner && (
        <div className={styles.banner} aria-live="polite">
          {banner}
        </div>
      )}

      <div className={styles.controls}>
        <div className={`${styles.hintBox} ${hasThrown ? styles.hintFaded : ""}`}>
          <span className={styles.hintTitle}>
            {isRoyalFlushReady ? "Royal Flush · 5 / 5" : `Pick a Card · ${usedIds.size} / 5`}
          </span>
          <span className={styles.hintSub}>
            {isRoyalFlushReady
              ? "All five cards. One final hand."
              : "Hold to charge · Drag to aim · Release to throw"}
          </span>
        </div>

        {isRoyalFlushReady && (
          <button
            type="button"
            disabled={royalFlushActive}
            onClick={handleRoyalFlush}
            className={styles.royalFlushBtn}
          >
            Royal Flush
          </button>
        )}
      </div>
    </>
  );
}
