"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Yggdrasil.module.css";

gsap.registerPlugin(ScrollTrigger);

const YggdrasilScene = dynamic(() => import("./YggdrasilScene"), {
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

// Phase 6 — Yggdrasil: The Tree of Eternity (3 scenes, reversible ScrollTrigger).
export default function YggdrasilSection() {
  const sectionRef = useRef(null);
  const scene1Ref = useRef(null);
  const scene2TagRef = useRef(null);
  const finalTitleRef = useRef(null);
  const closingRef = useRef(null);
  const progressBarRef = useRef(null);

  const animRef = useRef({
    treeGrowth: 0,
    energyIntensity: 0.4,
    particleVisibility: 0,
    environmentTransition: 0,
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
      el.style.setProperty("--ygg-nav-top", `${Math.round(nav.getBoundingClientRect().bottom + gap)}px`);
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

  // Master reversible ScrollTrigger (0 -> 1) driving Scene 01, Scene 02 & Scene 03.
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
          treeGrowth: 1,
          energyIntensity: 1,
          particleVisibility: 0.7,
          environmentTransition: 1,
          cameraProgress: 1,
        };
        if (scene1Ref.current) scene1Ref.current.style.opacity = "0";
        if (scene2TagRef.current) scene2TagRef.current.style.opacity = "0";
        if (finalTitleRef.current) finalTitleRef.current.style.opacity = "1";
        if (closingRef.current) closingRef.current.style.opacity = "1";
        return;
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${window.innerHeight * 3.4}`,
        pin: true,
        scrub: 0.75,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const a = animRef.current;

          a.environmentTransition = smooth(0.0, 0.24, p);
          a.treeGrowth = smooth(0.04, 0.74, p);
          a.energyIntensity = smooth(0.04, 0.65, p);
          a.particleVisibility = smooth(0.32, 0.75, p);
          a.cameraProgress = p;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
          }

          // Scene 01 (0–20%): Beyond Destruction
          if (scene1Ref.current) {
            const fadeOut = 1 - smooth(0.16, 0.24, p);
            scene1Ref.current.style.opacity = fadeOut.toFixed(4);
            scene1Ref.current.style.transform = `translate3d(0, ${(1 - fadeOut) * -12}px, 0)`;
          }

          // Scene 02 minimal designation (22–66%)
          if (scene2TagRef.current) {
            const fi = smooth(0.22, 0.28, p);
            const fo = 1 - smooth(0.62, 0.68, p);
            scene2TagRef.current.style.opacity = (fi * fo).toFixed(4);
          }

          // Scene 03 main title (78–100%)
          if (finalTitleRef.current) {
            const fi = smooth(0.76, 0.87, p);
            finalTitleRef.current.style.opacity = fi.toFixed(4);
            finalTitleRef.current.style.transform = `translate3d(0, ${(1 - fi) * 16}px, 0)`;
          }

          // Final closing line (90–100%)
          if (closingRef.current) {
            const fi = smooth(0.89, 0.97, p);
            closingRef.current.style.opacity = fi.toFixed(4);
            closingRef.current.style.transform = `translate3d(0, ${(1 - fi) * 10}px, 0)`;
          }
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  const isActive = webglOk && isVisible && docVisible;

  return (
    <section
      id="yggdrasil"
      ref={sectionRef}
      aria-label="Yggdrasil — The Tree of Eternity"
      className={styles.section}
    >
      <div className={styles.canvasWrap}>
        {webglOk ? (
          <YggdrasilScene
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

      {/* Subtle bottom contrast so monumental Yggdrasil stays completely clear */}
      <div className={styles.vignette} aria-hidden="true" />

      {/* Scene 01 — The Spark of Existence */}
      <div ref={scene1Ref} className={styles.scene1Copy} style={{ opacity: 1 }}>
        <p className={styles.eyebrow}>BEYOND DESTRUCTION</p>
        <p className={`type-narrative ${styles.sparkSub}`}>Existence finds a way.</p>
      </div>

      {/* Scene 02 — Minimal formation tag */}
      <div ref={scene2TagRef} className={styles.scene2Tag} style={{ opacity: 0 }}>
        <p className={styles.eyebrow}>MULTIVERSAL PHENOMENON / 003</p>
      </div>

      {/* Scene 03 — Monumental final title placed in reserved lower safe area */}
      <div ref={finalTitleRef} className={styles.finalTitleWrap} style={{ opacity: 0 }}>
        <p className={styles.eyebrow}>MULTIVERSAL PHENOMENON / 003</p>
        <h2 className={styles.yggTitle}>YGGDRASIL</h2>
        <p className={styles.yggSubtitle}>THE TREE OF ETERNITY</p>
        <p className={`type-narrative ${styles.yggNarrative}`}>
          Infinite realities. One eternal purpose.
        </p>
      </div>

      <div ref={closingRef} className={styles.closingWrap} style={{ opacity: 0 }}>
        <p className={styles.closingLine}>FOR ALL TIME. ALWAYS.</p>
      </div>

      <div className={styles.progressTrack} aria-hidden="true">
        <div ref={progressBarRef} className={styles.progressFill} />
      </div>
    </section>
  );
}
