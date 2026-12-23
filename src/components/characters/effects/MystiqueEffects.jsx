"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./MystiqueEffects.module.css";

// Compatible standing shapeshifting identities audited from actual renders.
// Professor X is intentionally EXCLUDED from interactive morphing because his render
// sits in a full metallic wheelchair (kept as a decorative reflection only).
const IDENTITY_META = {
  cyclops: {
    id: "cyclops",
    name: "Cyclops",
    realName: "Scott Summers",
    accent: "#DC2626",
    renderSrc: "/images/characters/cyclops/render.webp",
  },
  magneto: {
    id: "magneto",
    name: "Magneto",
    realName: "Erik Lehnsherr",
    accent: "#A61B46",
    renderSrc: "/images/characters/magneto/render.webp",
  },
  wolverine: {
    id: "wolverine",
    name: "Wolverine",
    realName: "Logan",
    accent: "#EAB308",
    renderSrc: "/images/characters/wolverine/render.webp",
  },
};

const TRUE_FORM_PROFILE = "/images/characters/mystique/profile.webp";

// A THOUSAND FACES — 14 asymmetrical mirror shards (desktop 14 / tablet 10 / mobile 6).
// All 3 interactive Identity Theft shards live cleanly in the open corridor LEFT of the
// character (`x: 42%–55%`) so NONE ever block Mystique's or the disguised character's face!
const MIRROR_SHARDS = [
  {
    id: "m-rear-1",
    layer: "interactive",
    x: "45%",
    y: "26%",
    w: 76,
    h: 108,
    rot: -13,
    clip: "polygon(18% 0%, 92% 12%, 78% 88%, 8% 100%, 0% 34%)",
    dur: 10.4,
    dx: 4,
    dy: -8,
    portrait: "/images/characters/cyclops/profile.webp",
    targetCharacterId: "cyclops",
    interactive: true,
    scalePulse: true,
  },
  {
    id: "m-rear-2",
    layer: "interactive",
    x: "50%",
    y: "42%",
    w: 82,
    h: 118,
    rot: 10,
    clip: "polygon(8% 10%, 88% 0%, 100% 68%, 34% 100%, 0% 56%)",
    dur: 11.2,
    dx: -5,
    dy: -9,
    portrait: "/images/characters/magneto/profile.webp",
    targetCharacterId: "magneto",
    interactive: true,
    scalePulse: true,
  },
  {
    id: "m-mid-1",
    layer: "interactive",
    x: "46%",
    y: "58%",
    w: 84,
    h: 122,
    rot: -9,
    clip: "polygon(12% 0%, 86% 18%, 100% 82%, 38% 100%, 0% 62%)",
    dur: 8.6,
    dx: 6,
    dy: -10,
    portrait: "/images/characters/wolverine/profile.webp",
    targetCharacterId: "wolverine",
    interactive: true,
    scalePulse: true,
  },
  // Decorative Professor X reflection (becomes Mystique's true-form reflection when disguised!)
  // Placed cleanly behind the upper-left corridor — NEVER over the character's head!
  {
    id: "m-mid-2",
    layer: "rear",
    x: "57%",
    y: "22%",
    w: 78,
    h: 112,
    rot: 12,
    clip: "polygon(22% 0%, 100% 8%, 88% 78%, 14% 100%, 0% 42%)",
    dur: 9.1,
    dx: -6,
    dy: -11,
    portrait: "/images/characters/professor-xavier/profile.webp",
    showTrueFormWhenDisguised: true,
    scalePulse: true,
  },
  {
    id: "m-rear-3",
    layer: "rear",
    x: "58%",
    y: "66%",
    w: 60,
    h: 84,
    rot: -11,
    clip: "polygon(24% 0%, 100% 18%, 74% 100%, 0% 78%)",
    dur: 9.8,
    dx: 3,
    dy: 7,
    hideOnMobile: true,
  },
  {
    id: "m-rear-4",
    layer: "rear",
    x: "90%",
    y: "58%",
    w: 64,
    h: 88,
    rot: 22,
    clip: "polygon(0% 14%, 76% 0%, 100% 74%, 28% 100%)",
    dur: 10.8,
    dx: -4,
    dy: 8,
    hideOnTablet: true,
  },
  {
    id: "m-mid-3",
    layer: "rear",
    x: "41%",
    y: "44%",
    w: 48,
    h: 72,
    rot: -24,
    clip: "polygon(34% 0%, 100% 24%, 66% 100%, 0% 70%)",
    dur: 7.4,
    dx: 5,
    dy: -7,
    hideOnMobile: true,
  },
  {
    id: "m-mid-4",
    layer: "rear",
    x: "92%",
    y: "42%",
    w: 56,
    h: 84,
    rot: 24,
    clip: "polygon(0% 20%, 82% 0%, 100% 84%, 18% 100%)",
    dur: 7.9,
    dx: -5,
    dy: -8,
    hideOnMobile: true,
  },
  {
    id: "m-mid-5",
    layer: "rear",
    x: "63%",
    y: "14%",
    w: 46,
    h: 64,
    rot: -8,
    clip: "polygon(16% 0%, 100% 22%, 78% 100%, 0% 72%)",
    dur: 8.2,
    dx: 4,
    dy: -6,
    hideOnTablet: true,
  },
  {
    id: "m-mid-6",
    layer: "rear",
    x: "84%",
    y: "16%",
    w: 48,
    h: 68,
    rot: 19,
    clip: "polygon(28% 0%, 100% 14%, 82% 100%, 0% 80%)",
    dur: 8.8,
    dx: -3,
    dy: -7,
    hideOnTablet: true,
  },
  {
    id: "m-mid-7",
    layer: "rear",
    x: "50%",
    y: "76%",
    w: 44,
    h: 58,
    rot: -16,
    clip: "polygon(20% 0%, 100% 30%, 70% 100%, 0% 66%)",
    dur: 6.9,
    dx: 4,
    dy: 6,
    hideOnMobile: true,
  },
  {
    id: "m-mid-8",
    layer: "rear",
    x: "88%",
    y: "72%",
    w: 48,
    h: 64,
    rot: 12,
    clip: "polygon(12% 0%, 96% 18%, 80% 100%, 0% 76%)",
    dur: 7.2,
    dx: -4,
    dy: 7,
    hideOnTablet: true,
  },
  // Limited outer foreground shards far from face/body
  {
    id: "m-front-1",
    layer: "front",
    x: "40%",
    y: "18%",
    w: 38,
    h: 62,
    rot: -28,
    clip: "polygon(40% 0%, 100% 22%, 62% 100%, 0% 68%)",
    dur: 6.4,
    dx: 7,
    dy: -9,
  },
  {
    id: "m-front-2",
    layer: "front",
    x: "94%",
    y: "26%",
    w: 42,
    h: 68,
    rot: 26,
    clip: "polygon(14% 0%, 100% 34%, 72% 100%, 0% 74%)",
    dur: 6.8,
    dx: -7,
    dy: -10,
  },
];

const GLASS_MOTES = [
  { x: 52, y: 20, s: 2.5, crimson: false, dur: 6.2, dx: 6, dy: -16 },
  { x: 79, y: 26, s: 2, crimson: true, dur: 5.8, dx: -7, dy: -14 },
  { x: 58, y: 54, s: 2.5, crimson: false, dur: 6.6, dx: 5, dy: -18 },
  { x: 86, y: 48, s: 2, crimson: false, dur: 5.4, dx: -6, dy: -12 },
  { x: 64, y: 70, s: 2, crimson: true, dur: 6.8, dx: 4, dy: -15 },
  { x: 89, y: 68, s: 2.5, crimson: false, dur: 6.0, dx: -5, dy: -16 },
];

function preloadImage(src) {
  if (!src || typeof window === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

export default function MystiqueEffects({ assumedId = null, onAssumeIdentity }) {
  const rootRef = useRef(null);
  const posterRef = useRef(null);
  const shardFloatRefs = useRef([]);
  const shardScaleRefs = useRef([]);
  const shardSheenRefs = useRef([]);
  const scaleHaloRef = useRef(null);
  const moteRefs = useRef([]);

  const stateRef = useRef("TRUE_FORM");
  const activeTlRef = useRef(null);
  const [isTransforming, setIsTransforming] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  // Sync Mystique heading identity accent when assumed identity changes
  useEffect(() => {
    const poster = posterRef.current || rootRef.current?.closest("section");
    if (!poster) return;
    posterRef.current = poster;
    const meta = assumedId ? IDENTITY_META[assumedId] : null;
    if (meta) {
      poster.setAttribute("data-mys-accent", meta.id);
      poster.style.setProperty("--mystique-accent", meta.accent);
    } else {
      poster.removeAttribute("data-mys-accent");
      poster.style.removeProperty("--mystique-accent");
    }
  }, [assumedId]);

  // Quietly preload only the 3 compatible shapeshifting target renders on Mystique mount.
  useEffect(() => {
    Object.values(IDENTITY_META).forEach((m) => {
      preloadImage(m.renderSrc);
    });
  }, []);

  const transformToIdentity = useCallback(
    async (targetId) => {
      if (stateRef.current === "TRANSFORMING" || stateRef.current === "REVERTING") return;
      if (targetId === (assumedId || null)) return;
      if (targetId !== null && !IDENTITY_META[targetId]) return;

      const poster = posterRef.current || rootRef.current?.closest("section");
      if (!poster) return;
      posterRef.current = poster;

      const renderEl = poster.querySelector("[data-mys-render]");
      const veilEl = poster.querySelector("[data-mys-scale-veil]");
      const haloEl = scaleHaloRef.current;

      const isReverting = targetId === null;
      stateRef.current = isReverting ? "REVERTING" : "TRANSFORMING";
      setIsTransforming(true);

      const targetMeta = targetId ? IDENTITY_META[targetId] : null;
      if (targetMeta) {
        await preloadImage(targetMeta.renderSrc);
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (activeTlRef.current) activeTlRef.current.kill();

      const waveProxy = { val: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          activeTlRef.current = null;
          stateRef.current = isReverting ? "TRUE_FORM" : "ASSUMED_IDENTITY";
          setIsTransforming(false);
          setAnnouncement(
            isReverting
              ? "Mystique restored to her true form"
              : `Assumed identity: ${targetMeta.name} (${targetMeta.realName})`
          );
        },
      });
      activeTlRef.current = tl;

      if (reduced) {
        if (renderEl) tl.to(renderEl, { opacity: 0.15, duration: 0.16 }, 0);
        tl.call(() => onAssumeIdentity?.(targetId), null, 0.17);
        if (renderEl) tl.to(renderEl, { opacity: 1, duration: 0.22 }, 0.18);
        return;
      }

      // Stage 1: Identity Acquisition — heading wave & halo awaken
      tl.to(
        waveProxy,
        {
          val: 1,
          duration: 0.36,
          ease: "power2.out",
          onUpdate: () => poster.style.setProperty("--mystique-wave", waveProxy.val.toFixed(3)),
        },
        0
      );

      if (haloEl) {
        tl.fromTo(
          haloEl,
          { opacity: 0, scale: 0.9 },
          { opacity: 0.72, scale: 1.04, duration: 0.36, ease: "power2.out" },
          0
        );
      }

      // Stage 2: Biological Awakening — organic cobalt scale veil rises across silhouette
      if (veilEl) {
        tl.fromTo(
          veilEl,
          { opacity: 0, scale: 0.88 },
          { opacity: 0.96, scale: 1.04, duration: 0.42, ease: "power2.out" },
          0.08
        );
      }

      // Stage 3: Concealed Identity Reconstruction — swap render beneath organic scales
      if (renderEl) {
        tl.to(renderEl, { opacity: 0.08, duration: 0.24, ease: "power2.in" }, 0.28);
      }
      tl.call(() => onAssumeIdentity?.(targetId), null, 0.56);

      // Stage 4: Assumed Identity / True Form reveal as scales retreat
      if (renderEl) {
        tl.to(renderEl, { opacity: 1, duration: 0.42, ease: "power2.out" }, 0.6);
      }
      if (veilEl) {
        tl.to(veilEl, { opacity: 0, scale: 1.12, duration: 0.58, ease: "power2.out" }, 0.64);
      }
      if (haloEl) {
        tl.to(haloEl, { opacity: 0, scale: 1.1, duration: 0.62, ease: "power2.in" }, 0.64);
      }
      tl.to(
        waveProxy,
        {
          val: 0,
          duration: 0.62,
          ease: "sine.inOut",
          onUpdate: () => poster.style.setProperty("--mystique-wave", waveProxy.val.toFixed(3)),
        },
        0.72
      );
    },
    [assumedId, onAssumeIdentity]
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    posterRef.current = root.closest("section");

    const floats = shardFloatRefs.current.slice();
    const scales = shardScaleRefs.current.slice();
    const sheens = shardSheenRefs.current.slice();
    const motes = moteRefs.current.slice();
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      floats.forEach((el, idx) => {
        if (!el) return;
        const cfg = MIRROR_SHARDS[idx];
        entranceTl.fromTo(
          el,
          { opacity: 0, scale: 0.78, y: 14 },
          { opacity: 1, scale: 1, y: 0, duration: 0.62 },
          0.12 + (idx % 5) * 0.055 + (cfg?.layer === "front" ? 0.14 : 0)
        );
      });

      if (scaleHaloRef.current) {
        entranceTl
          .fromTo(
            scaleHaloRef.current,
            { opacity: 0, scale: 0.92 },
            { opacity: 0.56, scale: 1.02, duration: 0.42, ease: "power2.out" },
            0.22
          )
          .to(
            scaleHaloRef.current,
            { opacity: 0, scale: 1.08, duration: 0.68, ease: "power2.in" },
            0.64
          );
      }

      const ambientTweens = [];
      floats.forEach((el, idx) => {
        if (!el) return;
        const cfg = MIRROR_SHARDS[idx];
        if (!cfg) return;
        ambientTweens.push(
          gsap.to(el, {
            x: cfg.dx,
            y: cfg.dy,
            rotation: idx % 2 === 0 ? 3.5 : -3.5,
            duration: cfg.dur,
            delay: 0.65 + (idx % 4) * 0.3,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          })
        );
      });

      scales.forEach((el, idx) => {
        if (!el) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.06 },
            {
              opacity: 0.58,
              duration: 2.2,
              repeat: -1,
              repeatDelay: 4.8 + idx * 1.4,
              yoyo: true,
              delay: 1.8 + idx * 1.9,
              ease: "sine.inOut",
            }
          )
        );
      });

      sheens.forEach((el, idx) => {
        if (!el) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { xPercent: -35, opacity: 0.18 },
            {
              xPercent: 35,
              opacity: 0.56,
              duration: 2.4,
              repeat: -1,
              repeatDelay: 5.2 + (idx % 4) * 1.3,
              delay: 1.2 + (idx % 5) * 0.9,
              ease: "sine.inOut",
            }
          )
        );
      });

      const waveProxy = { val: 0 };
      const waveTl = gsap.timeline({ repeat: -1, repeatDelay: 6.0, delay: 2.1 });
      waveTl
        .to(waveProxy, {
          val: 1,
          duration: 1.1,
          ease: "sine.out",
          onUpdate: () => posterRef.current?.style.setProperty("--mystique-wave", waveProxy.val.toFixed(3)),
        })
        .to(waveProxy, {
          val: 0,
          duration: 1.2,
          ease: "sine.in",
          onUpdate: () => posterRef.current?.style.setProperty("--mystique-wave", waveProxy.val.toFixed(3)),
        });

      motes.forEach((el, idx) => {
        if (!el) return;
        const m = GLASS_MOTES[idx];
        if (!m) return;
        ambientTweens.push(
          gsap.fromTo(
            el,
            { opacity: 0.16, x: 0, y: 0 },
            {
              opacity: m.crimson ? 0.56 : 0.72,
              x: m.dx,
              y: m.dy,
              duration: m.dur,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          )
        );
      });

      let visible = true;
      const syncPaused = () => {
        const paused = !visible || document.hidden;
        entranceTl.paused(paused);
        waveTl.paused(paused);
        ambientTweens.forEach((tw) => tw.paused(paused));
        if (activeTlRef.current) activeTlRef.current.paused(paused);
      };

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncPaused();
      });
      observer.observe(root);
      document.addEventListener("visibilitychange", syncPaused);

      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", syncPaused);
        entranceTl.kill();
        waveTl.kill();
        ambientTweens.forEach((tw) => tw.kill());
      };
    });

    return () => {
      media.revert();
      if (activeTlRef.current) {
        activeTlRef.current.kill();
        activeTlRef.current = null;
      }
      posterRef.current?.style.removeProperty("--mystique-wave");
      posterRef.current?.style.removeProperty("--mystique-accent");
      posterRef.current?.removeAttribute("data-mys-accent");
    };
  }, []);

  const renderShard = (shard, idx) => {
    const visClass = shard.hideOnMobile
      ? styles.mobileHide
      : shard.hideOnTablet
        ? styles.tabletHide
        : "";
    const depthClass =
      shard.layer === "front" ? styles.shardFront : shard.interactive ? "" : styles.shardRear;
    const isSelected = Boolean(shard.interactive && assumedId === shard.targetCharacterId);
    const targetMeta = shard.targetCharacterId ? IDENTITY_META[shard.targetCharacterId] : null;
    const portraitSrc =
      shard.showTrueFormWhenDisguised && assumedId ? TRUE_FORM_PROFILE : shard.portrait;

    const glassInner = (
      <div className={styles.shardGlass} style={{ clipPath: shard.clip }}>
        {portraitSrc && (
          <Image
            src={portraitSrc}
            alt=""
            fill
            sizes="120px"
            className={`${styles.shardPortrait} ${
              shard.showTrueFormWhenDisguised && assumedId ? styles.trueFormPortrait : ""
            }`}
          />
        )}
        {shard.scalePulse && (
          <div
            ref={(el) => {
              shardScaleRefs.current[idx] = el;
            }}
            className={styles.shardScales}
          />
        )}
        <div
          ref={(el) => {
            shardSheenRefs.current[idx] = el;
          }}
          className={styles.shardSheen}
        />
      </div>
    );

    return (
      <div
        key={shard.id}
        data-shard-id={shard.id}
        data-target-character={shard.targetCharacterId || undefined}
        data-depth={shard.layer === "front" ? "9" : "-4"}
        className={`${styles.shardSlot} ${shard.interactive ? styles.shardInteractiveSlot : ""} ${depthClass} ${
          isSelected ? styles.shardSelected : ""
        } ${visClass}`}
        style={{
          left: shard.x,
          top: shard.y,
          width: `${shard.w}px`,
          height: `${shard.h}px`,
          transform: `rotate(${shard.rot}deg)`,
          ...(targetMeta ? { "--shard-accent": targetMeta.accent } : {}),
        }}
      >
        <div
          ref={(el) => {
            shardFloatRefs.current[idx] = el;
          }}
          className={styles.shardFloat}
        >
          {shard.interactive && targetMeta ? (
            <button
              type="button"
              className={styles.shardButton}
              aria-label={`Assume ${targetMeta.name}'s appearance`}
              aria-pressed={isSelected}
              disabled={isTransforming || isSelected}
              onClick={() => transformToIdentity(shard.targetCharacterId)}
            >
              {glassInner}
              <span className={styles.shardLabel} aria-hidden="true">
                {targetMeta.name}
              </span>
            </button>
          ) : (
            glassInner
          )}
        </div>
      </div>
    );
  };

  const assumedMeta = assumedId ? IDENTITY_META[assumedId] : null;

  return (
    <div ref={rootRef} className={styles.wrapper}>
      {/* Rear environmental grading, decorative shards, scale halo & floor reflection */}
      <div className={styles.rearLayer} aria-hidden="true">
        <div className={styles.hallGrade} />

        {MIRROR_SHARDS.map((shard, idx) =>
          shard.layer === "rear" ? renderShard(shard, idx) : null
        )}

        <div ref={scaleHaloRef} className={styles.scaleRevealHalo} />

        <div className={styles.groundShadow} />
        {!assumedId && (
          <div className={styles.floorReflection}>
            <Image
              src="/images/characters/mystique/render.webp"
              alt=""
              fill
              sizes="190px"
              className={styles.reflectionImg}
            />
          </div>
        )}

        {GLASS_MOTES.map((m, idx) => (
          <span
            key={`mys-mote-${idx}`}
            ref={(el) => {
              moteRefs.current[idx] = el;
            }}
            className={`${styles.mote} ${m.crimson ? styles.moteCrimson : styles.moteSilver}`}
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: `${m.s}px`,
              height: `${m.s}px`,
            }}
          />
        ))}
      </div>

      {/* Limited outer foreground shards */}
      <div className={styles.frontLayer} aria-hidden="true">
        {MIRROR_SHARDS.map((shard, idx) =>
          shard.layer === "front" ? renderShard(shard, idx) : null
        )}
      </div>

      {/* Interactive Identity Theft mirror fragments */}
      <div className={styles.interactiveLayer} role="group" aria-label="Identity reflection mirrors">
        {MIRROR_SHARDS.map((shard, idx) =>
          shard.layer === "interactive" ? renderShard(shard, idx) : null
        )}
      </div>

      {/* Minimal guidance, Assumed Identity badge & REVEAL TRUE FORM control */}
      <div className={styles.controlsDock}>
        {assumedMeta ? (
          <>
            <div
              className={styles.assumedBadge}
              style={{ "--badge-accent": assumedMeta.accent }}
            >
              <span className={styles.assumedEyebrow}>Assumed Identity</span>
              <span className={styles.assumedName}>{assumedMeta.realName}</span>
            </div>
            <button
              type="button"
              className={styles.revealBtn}
              disabled={isTransforming}
              onClick={() => transformToIdentity(null)}
            >
              Reveal True Form
            </button>
          </>
        ) : (
          <div className={styles.guidance}>
            <p className={styles.guidanceTitle}>A Thousand Faces</p>
            <p className={styles.guidanceSub}>Select a reflection to assume its identity.</p>
          </div>
        )}
      </div>

      <div className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
