"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./MultiverseGateway.module.css";

gsap.registerPlugin(ScrollTrigger);

const GatewayScene = dynamic(() => import("./gateway/GatewayScene"), {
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

// Home Route final chapter — Beyond Our Reality: 3D Dimensional Breach Gateway.
// Lazy-mounts the single R3F canvas near the viewport and syncs fresh entry to /multiverse top.
export default function MultiverseGateway() {
  const router = useRouter();
  const sectionRef = useRef(null);
  const auraRef = useRef(null);
  const copyRef = useRef(null);
  const eyebrowRef = useRef(null);
  const titleRef = useRef(null);
  const descRef = useRef(null);
  const ctaRef = useRef(null);
  const veilRef = useRef(null);

  const animRef = useRef({ breach: 0, activate: 0 });
  const activatingRef = useRef(false);
  const fallbackTimerRef = useRef(null);
  const activationTlRef = useRef(null);

  const [mount3D, setMount3D] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [docVisible, setDocVisible] = useState(true);
  const [webglOk, setWebglOk] = useState(true);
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

    const el = sectionRef.current;
    let nearObs;
    let visObs;
    if (el && "IntersectionObserver" in window) {
      nearObs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setMount3D(true);
            nearObs.disconnect();
          }
        },
        { rootMargin: "320px 0px" }
      );
      nearObs.observe(el);

      visObs = new IntersectionObserver(
        ([entry]) => setIsVisible(entry.isIntersecting),
        { threshold: 0.02 }
      );
      visObs.observe(el);
    } else {
      const id = window.requestAnimationFrame(() => {
        setMount3D(true);
        setIsVisible(true);
      });
      return () => window.cancelAnimationFrame(id);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      mq.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", syncViewport);
      document.removeEventListener("visibilitychange", onVis);
      nearObs?.disconnect();
      visObs?.disconnect();
    };
  }, []);

  // Reset activation state on unmount or browser back/forward return.
  useEffect(() => {
    const resetState = () => {
      activatingRef.current = false;
      animRef.current.activate = 0;
      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      activationTlRef.current?.kill();
      activationTlRef.current = null;
      if (veilRef.current) gsap.set(veilRef.current, { opacity: 0 });
      if (copyRef.current) gsap.set(copyRef.current, { opacity: 1, y: 0 });
      if (auraRef.current) gsap.set(auraRef.current, { scale: 1, opacity: 1 });
    };

    window.addEventListener("pageshow", resetState);
    return () => {
      window.removeEventListener("pageshow", resetState);
      resetState();
    };
  }, []);

  // Reversible 4-stage ScrollTrigger entrance (0 -> 1, no pinning trap).
  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        animRef.current.breach = 1;
        gsap.set(
          [
            auraRef.current,
            eyebrowRef.current,
            titleRef.current,
            descRef.current,
            ctaRef.current,
          ],
          { opacity: 1, y: 0, scale: 1 }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          end: "top 14%",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            animRef.current.breach = Math.min(1, self.progress * 1.15);
          },
        },
      });

      tl.fromTo(
        auraRef.current,
        { opacity: 0.14, scale: 0.85 },
        { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" },
        0
      )
        .fromTo(
          eyebrowRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" },
          0.32
        )
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.36, ease: "power3.out" },
          0.42
        )
        .fromTo(
          descRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" },
          0.56
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
          0.68
        );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  // 1.3s 3D camera breach-entry sequence -> fresh navigation to /multiverse top (Earth intro).
  const handleEnterMultiverse = (event) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    if (activatingRef.current) return;
    activatingRef.current = true;

    const markFreshEntry = () => {
      try {
        window.sessionStorage.setItem("mv_fresh_entry", "1");
      } catch {
        // Ignore storage errors in private browsing
      }
    };

    if (reducedMotion) {
      markFreshEntry();
      router.push("/multiverse", { scroll: true });
      return;
    }

    let navigated = false;
    const go = () => {
      if (navigated) return;
      navigated = true;
      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      markFreshEntry();
      router.push("/multiverse", { scroll: true });
    };

    fallbackTimerRef.current = window.setTimeout(go, 1550);

    const tl = gsap.timeline({ onComplete: go });
    activationTlRef.current = tl;

    tl.to(
      animRef.current,
      { activate: 1, duration: 1.15, ease: "power3.in" },
      0
    )
      .to(
        auraRef.current,
        { scale: 1.5, opacity: 1, duration: 0.45, ease: "power2.out" },
        0
      )
      .to(
        copyRef.current,
        { opacity: 0, y: -16, duration: 0.36, ease: "power2.in" },
        0.12
      )
      .to(
        veilRef.current,
        { opacity: 1, duration: 0.45, ease: "power2.in" },
        0.74
      );
  };

  const sceneActive = mount3D && webglOk && isVisible && docVisible;

  return (
    <section
      ref={sectionRef}
      id="beyond-our-reality"
      aria-label="Beyond Our Reality — Multiverse Gateway"
      className={`${styles.section} ${isVisible ? styles.isActive : ""}`}
    >
      {/* Layer 1: Cosmic Void + Seamless Top Blend */}
      <div className={styles.voidLayer} aria-hidden="true" />
      <div className={styles.topSeam} aria-hidden="true" />
      <div className={styles.starfield} aria-hidden="true" />

      {/* Layer 2: Restrained Atmospheric Aura */}
      <div ref={auraRef} className={styles.auraLayer} aria-hidden="true" />

      {/* Layer 3: Real-time 3D Dimensional Breach (lazy-loaded near viewport) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        {mount3D && webglOk ? (
          <GatewayScene
            animRef={animRef}
            isActive={sceneActive}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onContextLost={() => setWebglOk(false)}
          />
        ) : (
          <div className={styles.riftWrap}>
            <div className={styles.riftOuter} />
            <div className={styles.riftInner} />
            <div className={styles.riftCore} />
          </div>
        )}
      </div>

      {/* Layer 4: Readable Foreground Typography & Activation Control */}
      <div ref={copyRef} className={styles.content}>
        <p ref={eyebrowRef} className={`type-label ${styles.eyebrow}`}>
          THE NEXT CHAPTER
        </p>

        <h2 ref={titleRef} className={`type-chapter-heading ${styles.title}`}>
          <span className={styles.titleTop}>BEYOND OUR</span>
          <span className={styles.titleMain}>REALITY</span>
        </h2>

        <p ref={descRef} className={`type-narrative ${styles.description}`}>
          <span>One universe was never the whole story.</span>
          <span>Beyond everything we know, countless realities await.</span>
        </p>

        <div ref={ctaRef} className={styles.ctaWrap}>
          <Link
            href="/multiverse"
            onClick={handleEnterMultiverse}
            className={styles.ctaButton}
          >
            <span>ENTER THE MULTIVERSE</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
              className={styles.ctaArrow}
            >
              <path
                d="M5 12h14M13 6l6 6-6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>

      <div ref={veilRef} className={styles.transitionVeil} aria-hidden="true" />
    </section>
  );
}
