"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MAX_BLAST_RADIUS } from "./utils/cosmicBlastGeometry";
import styles from "./Incursion.module.css";

gsap.registerPlugin(ScrollTrigger);

const IncursionScene = dynamic(() => import("./IncursionScene"), {
  ssr: false,
});

function detectWebGL() {
  if (typeof window === "undefined") return true;
  try {
    const c = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

// 6-stage deterministic Cosmic Blast choreography (matches scroll ranges 0 -> 1)
const STAGES = [
  {
    id: "convergence",
    eyebrow: "MULTIVERSAL PHENOMENON / 002",
    tone: "cool",
    top: "INCURSION",
    main: "IMMINENT.",
    subtitle: "Two realities. One inevitable collision.",
    desc: "",
    inStart: -1,
    inEnd: 0,
    outStart: 0.21,
    outEnd: 0.26,
  },
  {
    id: "contact",
    eyebrow: "STAGE 02 // DIRECT COLLISION",
    tone: "warn",
    top: "FIRST",
    main: "CONTACT",
    subtitle: "The boundaries no longer hold.",
    desc: "",
    inStart: 0.25,
    inEnd: 0.29,
    outStart: 0.37,
    outEnd: 0.41,
  },
  {
    id: "breaks",
    eyebrow: "STRUCTURAL BREAKDOWN",
    tone: "molten",
    top: "REALITY",
    main: "BREAKS",
    subtitle: "",
    desc: "",
    inStart: 0.41,
    inEnd: 0.45,
    outStart: 0.52,
    outEnd: 0.56,
  },
  {
    id: "critical",
    eyebrow: "ENERGY ACCUMULATION",
    tone: "crit",
    top: "CRITICAL",
    main: "THRESHOLD",
    subtitle: "",
    desc: "",
    inStart: 0.55,
    inEnd: 0.585,
    outStart: 0.625,
    outEnd: 0.655,
  },
  {
    id: "collapse",
    eyebrow: "MAXIMUM EXPANSION",
    tone: "molten",
    top: "REALITY",
    main: "COLLAPSE.",
    subtitle: "",
    desc: "",
    inStart: 0.77,
    inEnd: 0.8,
    outStart: 0.84,
    outEnd: 0.875,
  },
  {
    id: "aftermath",
    eyebrow: "INCURSION / AFTERMATH",
    tone: "ash",
    top: "THE PRICE OF",
    main: "EXISTENCE.",
    subtitle: "Where two worlds once existed, only silence remains.",
    desc: "",
    inStart: 0.88,
    inEnd: 0.93,
    outStart: 2,
    outEnd: 2.1,
  },
];

// Phase 5B.1 — Incursion: The Cosmic Blast (single canvas, reversible ScrollTrigger).
export default function IncursionSection() {
  const sectionRef = useRef(null);
  const stageRefs = useRef([]);
  const progressBarRef = useRef(null);
  const flareRef = useRef(null);

  const animRef = useRef({
    convergence: 0,
    atmosphereCompression: 0,
    surfaceCompression: 0,
    surfaceDamage: 0,
    cloudDisruption: 0,
    fragmentRelease: 0,
    energyAccumulation: 0,
    impactLightIntensity: 0,
    blastProgress: 0,
    blastRadius: 0,
    blastDensity: 0,
    shockwaveProgress: 0,
    debrisExpansion: 0,
    planetDestruction: 0,
    cooling: 0,
    cameraProgress: 0,
  });

  const [webglOk, setWebglOk] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [docVisible, setDocVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      if (!detectWebGL()) setWebglOk(false);
    });

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    const syncViewport = () => setIsMobile(window.innerWidth < 768);
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });

    const onVis = () => setDocVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    let observer;
    if (sectionRef.current && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => setIsVisible(entry.isIntersecting),
        { threshold: 0.01 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      mq.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", syncViewport);
      document.removeEventListener("visibilitychange", onVis);
      observer?.disconnect();
    };
  }, []);

  // Dynamically respect global fixed navbar height.
  useEffect(() => {
    const syncNav = () => {
      const el = sectionRef.current;
      const nav = document.querySelector("header");
      if (!el || !nav) return;
      const gap = window.innerWidth < 768 ? 16 : 26;
      el.style.setProperty("--inc-nav-top", `${Math.round(nav.getBoundingClientRect().bottom + gap)}px`);
    };
    syncNav();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncNav) : null;
    const nav = document.querySelector("header");
    if (ro && nav) ro.observe(nav);
    window.addEventListener("resize", syncNav, { passive: true });
    return () => {
      window.removeEventListener("resize", syncNav);
      ro?.disconnect();
    };
  }, []);

  // Master reversible ScrollTrigger progression (0 -> 1).
  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const smooth = (edge0, edge1, x) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        animRef.current = {
          convergence: 1,
          atmosphereCompression: 1,
          surfaceCompression: 0.6,
          surfaceDamage: 0.8,
          cloudDisruption: 0.7,
          fragmentRelease: 0.8,
          energyAccumulation: 0.65,
          impactLightIntensity: 0.8,
          blastProgress: 0,
          blastRadius: 0,
          blastDensity: 0,
          shockwaveProgress: 0,
          debrisExpansion: 0,
          planetDestruction: 0,
          cooling: 0,
          cameraProgress: 0.35,
        };
        stageRefs.current.forEach((node, idx) => {
          if (!node) return;
          node.style.opacity = idx === 1 ? "1" : "0";
          node.style.transform = "translate3d(0, 0, 0)";
        });
        return;
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${window.innerHeight * 6.8}`,
        pin: true,
        scrub: 0.75,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const a = animRef.current;

          a.cameraProgress = p;
          a.convergence = smooth(0.0, 0.36, p);
          a.atmosphereCompression = smooth(0.22, 0.38, p);
          a.surfaceCompression = smooth(0.31, 0.45, p);
          a.surfaceDamage = smooth(0.38, 0.62, p);
          a.cloudDisruption = smooth(0.33, 0.64, p);
          a.fragmentRelease = smooth(0.38, 0.65, p);
          a.energyAccumulation = smooth(0.46, 0.65, p);
          a.impactLightIntensity = smooth(0.3, 0.65, p);

          // Main Cosmic Blast (0.65 -> 0.85)
          const rawBlast = Math.max(0, Math.min(1, (p - 0.65) / 0.2));
          const blastEase = 1 - Math.pow(1 - rawBlast, 3);
          a.blastProgress = rawBlast;
          a.blastRadius = blastEase * MAX_BLAST_RADIUS;
          // Keep soft residual thermal cloud alive in the aftermath
          a.blastDensity =
            smooth(0.645, 0.695, p) * (1 - smooth(0.79, 0.96, p) * 0.76);

          // Progressive planet consumption strictly synchronized to fireball expansion
          a.planetDestruction = smooth(0.655, 0.765, p);

          // Expanding shockwave & outward debris acceleration
          a.shockwaveProgress = Math.max(0, Math.min(1, (p - 0.65) / 0.26));
          a.debrisExpansion = Math.max(0, Math.min(1, (p - 0.64) / 0.36));

          // Aftermath cooling (0.81 -> 1.0)
          a.cooling = smooth(0.81, 0.98, p);

          if (flareRef.current) {
            const flareIn = smooth(0.642, 0.665, p);
            const flareOut = 1 - smooth(0.675, 0.73, p);
            const fOp = flareIn * flareOut * 0.72;
            flareRef.current.style.opacity = fOp.toFixed(4);
            flareRef.current.style.transform = `translate3d(-50%, -50%, 0) scaleX(${(0.55 + flareIn * 0.75).toFixed(3)})`;
          }

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
          }

          for (let i = 0; i < STAGES.length; i++) {
            const node = stageRefs.current[i];
            if (!node) continue;
            const st = STAGES[i];
            const fadeIn = st.inStart < 0 ? 1 : smooth(st.inStart, st.inEnd, p);
            const fadeOut = st.outStart > 1 ? 1 : 1 - smooth(st.outStart, st.outEnd, p);
            const op = fadeIn * fadeOut;
            node.style.opacity = op.toFixed(4);
            node.style.transform = `translate3d(0, ${(1 - fadeIn) * 14 - (1 - fadeOut) * 12}px, 0)`;
          }
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  const isActive = webglOk && isVisible && docVisible;

  return (
    <section
      id="incursion"
      ref={sectionRef}
      aria-label="Incursion — The Cosmic Blast"
      className={styles.section}
    >
      <div className={styles.canvasWrap}>
        {webglOk ? (
          <IncursionScene
            animRef={animRef}
            isActive={isActive}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onContextLost={() => setWebglOk(false)}
          />
        ) : (
          <div className={styles.fallback} aria-hidden="true" />
        )}
      </div>

      <div className={styles.vignette} aria-hidden="true" />
      {!reducedMotion ? (
        <div ref={flareRef} className={styles.anamorphicFlare} aria-hidden="true" />
      ) : null}

      <div className={styles.copyLayer}>
        {STAGES.map((st, idx) => {
          const eyebrowClass =
            st.tone === "warn"
              ? styles.eyebrowWarn
              : st.tone === "crit"
                ? styles.eyebrowCrit
                : st.tone === "molten"
                  ? styles.eyebrowMolten
                  : st.tone === "ash"
                    ? styles.eyebrowAsh
                    : styles.eyebrow;

          const mainClass =
            st.tone === "crit"
              ? styles.titleMainCrit
              : st.tone === "molten"
                ? styles.titleMainMolten
                : st.tone === "ash"
                  ? styles.titleMainAsh
                  : styles.titleMain;

          return (
            <div
              key={st.id}
              ref={(el) => {
                stageRefs.current[idx] = el;
              }}
              className={styles.copyBlock}
              style={{ opacity: idx === 0 ? 1 : 0 }}
            >
              <p className={eyebrowClass}>{st.eyebrow}</p>
              <h2 className={`type-chapter-heading ${styles.title}`}>
                <span className={styles.titleTop}>{st.top}</span>
                <span className={mainClass}>{st.main}</span>
              </h2>
              {st.subtitle ? (
                <p className={`type-narrative ${styles.subtitle}`}>{st.subtitle}</p>
              ) : null}
              {st.desc ? <p className={`type-body ${styles.desc}`}>{st.desc}</p> : null}
            </div>
          );
        })}
      </div>

      <div className={styles.progressTrack} aria-hidden="true">
        <div ref={progressBarRef} className={styles.progressFill} />
      </div>
    </section>
  );
}
