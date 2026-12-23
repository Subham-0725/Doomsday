"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeroTypography from "./HeroTypography";
import MultiverseFallback from "./MultiverseFallback";
import NexusTypography from "../nexus/NexusTypography";
import NexusControls from "../nexus/NexusControls";
import RealityOverview from "../nexus/RealityOverview";
import AtmosphericDescent from "../expeditions/AtmosphericDescent";
import Earth616Expedition from "../expeditions/earth-616/Earth616Expedition";
import Earth828Expedition from "../expeditions/earth-828/Earth828Expedition";
import Earth10005Expedition from "../expeditions/earth-10005/Earth10005Expedition";
import Earth838Expedition from "../expeditions/earth-838/Earth838Expedition";
import DimensionalRupture from "../expeditions/the-void/DimensionalRupture";
import VoidExpedition from "../expeditions/the-void/VoidExpedition";
import { EXPEDITION_BY_ID } from "../expeditions/expeditionConfigs";
import {
  NEXUS_DEFAULT_ORBIT,
  REALITIES,
  REALITY_BY_ID,
} from "../data/realities";
import styles from "./MultiverseHero.module.css";
import nexusStyles from "../nexus/MultiverseNexus.module.css";

gsap.registerPlugin(ScrollTrigger);

// Single shared browser-only WebGL canvas for Phase 1 & Phase 2.
const MultiverseCanvas = dynamic(() => import("./MultiverseCanvas"), {
  ssr: false,
});

function detectWebGL() {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function MultiverseHero() {
  const sectionRef = useRef(null);
  const heroCopyRef = useRef(null);
  const stageThreeRef = useRef(null);
  const stageFourRef = useRef(null);
  const stageFiveRef = useRef(null);
  const scrollHintRef = useRef(null);

  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const orbitRef = useRef({
    theta: NEXUS_DEFAULT_ORBIT.theta,
    phi: NEXUS_DEFAULT_ORBIT.phi,
    radius: NEXUS_DEFAULT_ORBIT.radius,
    targetTheta: NEXUS_DEFAULT_ORBIT.theta,
    targetPhi: NEXUS_DEFAULT_ORBIT.phi,
    targetRadius: NEXUS_DEFAULT_ORBIT.radius,
  });
  const planetOrbitRef = useRef({
    targetTheta: 0,
    targetPhi: 1.42,
  });
  const labelElsRef = useRef({});
  const nexusHeaderRef = useRef(null);
  const protectedHeaderBottomRef = useRef(210);

  const [webglOk, setWebglOk] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [docVisible, setDocVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewport, setViewport] = useState({ isMobile: false, isTablet: false });

  // Explicit Phase 1 / Phase 2 camera-ownership state machine
  // HERO_CINEMATIC | NEXUS_EXPLORE | REALITY_APPROACH | REALITY_OVERVIEW | RETURN_TO_NEXUS
  const [mode, setMode] = useState("HERO_CINEMATIC");
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [showEnterNexus, setShowEnterNexus] = useState(false);
  const [hasExplored, setHasExplored] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [expeditionId, setExpeditionId] = useState(null);
  // Shared uniform bridge ref driving VoidRupture3D strictly inside useFrame (zero React re-renders).
  const voidRuptureRef = useRef({
    openAmount: 0,
    edgeIntensity: 1,
    coreOpacity: 1,
    opacity: 0,
    particleIntensity: 0,
  });

  // Capability, viewport, reduced-motion, and visibility lifecycle management.
  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      if (!detectWebGL()) {
        setWebglOk(false);
      }
    });

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(motionMq.matches);
      if (motionMq.matches) setShowEnterNexus(true);
    };
    syncMotion();
    motionMq.addEventListener("change", syncMotion);

    const syncViewport = () => {
      const w = window.innerWidth;
      const isMobile = w < 768;
      setViewport({
        isMobile,
        isTablet: w >= 768 && w < 1024,
      });
      orbitRef.current.targetRadius = isMobile ? 32 : NEXUS_DEFAULT_ORBIT.radius;
    };
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });

    const onVisibility = () => setDocVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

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
      motionMq.removeEventListener("change", syncMotion);
      window.removeEventListener("resize", syncViewport);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, []);

  // Restrained bounded pointer tracking for Phase 1 opening composition.
  useEffect(() => {
    if (reducedMotion || viewport.isMobile || mode !== "HERO_CINEMATIC") return;
    const onPointerMove = (event) => {
      pointerRef.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reducedMotion, viewport.isMobile, mode]);

  // Escape key skips Lightspeed entry, cancels approach, closes overview, or returns to journey.
  useEffect(() => {
    if (mode === "HERO_CINEMATIC") return;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (mode === "NEXUS_ENTRY") {
        setMode("NEXUS_EXPLORE");
      } else if (mode === "REALITY_OVERVIEW" || mode === "REALITY_APPROACH") {
        setMode("RETURN_TO_NEXUS");
      } else if (mode === "NEXUS_EXPLORE") {
        setHoveredId(null);
        setSelectedId(null);
        setMode("HERO_CINEMATIC");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode]);

  // Entrance typography stagger + ScrollTrigger progress choreography (Phase 1).
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        progressRef.current = 0;
        gsap.set("[data-mv-enter]", { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        "[data-mv-enter]",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.25,
        }
      );

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;

          if (heroCopyRef.current) {
            const fadeOut = 1 - Math.min(1, Math.max(0, (p - 0.12) / 0.18));
            heroCopyRef.current.style.opacity = String(fadeOut);
            heroCopyRef.current.style.transform = `translate3d(0, ${-p * 48}px, 0)`;
          }

          if (scrollHintRef.current) {
            const hintFade = 1 - Math.min(1, p / 0.08);
            scrollHintRef.current.style.opacity = String(hintFade);
          }

          const updateStage = (el, start, holdEnd, end) => {
            if (!el) return;
            const fadeIn = Math.min(1, Math.max(0, (p - start) / 0.06));
            const fadeOut = 1 - Math.min(1, Math.max(0, (p - holdEnd) / (end - holdEnd)));
            const opacity = fadeIn * fadeOut;
            el.style.opacity = String(opacity);
            el.style.transform = `translate3d(-50%, ${(1 - fadeIn) * 14}px, 0)`;
          };

          updateStage(stageThreeRef.current, 0.31, 0.43, 0.49);
          updateStage(stageFourRef.current, 0.52, 0.64, 0.7);
          updateStage(stageFiveRef.current, 0.73, 0.85, 0.92);

          setShowEnterNexus((prev) => {
            const next = p >= 0.9;
            return prev === next ? prev : next;
          });
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const enterNexus = useCallback(() => {
    if (mode !== "HERO_CINEMATIC") return;
    setHoveredId(null);
    setSelectedId(null);
    setMode("NEXUS_ENTRY");
  }, [mode]);

  // Measure actual rendered navbar height & Nexus header bounds (never inside the render loop).
  useEffect(() => {
    const measureSafeBounds = () => {
      const section = sectionRef.current;
      const navbar = document.querySelector("header");
      if (section && navbar) {
        const navRect = navbar.getBoundingClientRect();
        const gap = window.innerWidth < 768 ? 18 : 28;
        section.style.setProperty("--nexus-header-top", `${Math.round(navRect.bottom + gap)}px`);
      }
      if (nexusHeaderRef.current) {
        const hRect = nexusHeaderRef.current.getBoundingClientRect();
        protectedHeaderBottomRef.current = Math.round(hRect.bottom + 20);
      } else if (navbar) {
        protectedHeaderBottomRef.current = Math.round(navbar.getBoundingClientRect().bottom + 124);
      }
    };

    measureSafeBounds();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureSafeBounds) : null;
    const navbar = document.querySelector("header");
    if (ro && navbar) ro.observe(navbar);
    if (ro && nexusHeaderRef.current) ro.observe(nexusHeaderRef.current);
    window.addEventListener("resize", measureSafeBounds, { passive: true });
    const frameId = window.requestAnimationFrame(measureSafeBounds);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", measureSafeBounds);
      ro?.disconnect();
    };
  }, [mode, viewport]);

  const handleLabelProject = useCallback((id, x, y, inView) => {
    const el = labelElsRef.current[id];
    if (!el) return;
    if (!inView) {
      el.style.opacity = "0";
      return;
    }
    // Anchor by TOP edge so hover expansion grows downward only — never into the Nexus header.
    const safeTop = protectedHeaderBottomRef.current;
    const safeBottom = Math.max(safeTop + 40, window.innerHeight - 118);
    const clampedY = Math.max(safeTop, Math.min(safeBottom, y));
    const clampedX = Math.max(92, Math.min(window.innerWidth - 92, x));
    el.style.opacity = "1";
    el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, 0)`;
  }, []);

  const handleEntrySettled = useCallback(() => {
    setMode((prev) => (prev === "NEXUS_ENTRY" ? "NEXUS_EXPLORE" : prev));
  }, []);

  const exitNexus = useCallback(() => {
    setHoveredId(null);
    setSelectedId(null);
    setMode("HERO_CINEMATIC");
  }, []);

  const handleSelectReality = useCallback(
    (id) => {
      const reality = REALITY_BY_ID[id];
      if (mode !== "NEXUS_EXPLORE" || !reality) return;
      planetOrbitRef.current.targetTheta = reality.defaultTheta ?? 0;
      planetOrbitRef.current.targetPhi = reality.defaultPhi ?? 1.42;
      setHasExplored(true);
      setHoveredId(null);
      setSelectedId(id);
      setMode("REALITY_APPROACH");
    },
    [mode]
  );

  const handleApproachSettled = useCallback(() => {
    setMode((prev) => (prev === "REALITY_APPROACH" ? "REALITY_OVERVIEW" : prev));
  }, []);

  const handleReturnToNexus = useCallback(() => {
    if (mode !== "REALITY_OVERVIEW" && mode !== "REALITY_APPROACH") return;
    setMode("RETURN_TO_NEXUS");
  }, [mode]);

  const handleReturnSettled = useCallback(() => {
    setMode((prev) => {
      if (prev === "RETURN_TO_NEXUS") {
        setSelectedId(null);
        return "NEXUS_EXPLORE";
      }
      return prev;
    });
  }, []);

  // Preload active expedition assets quietly when its planetary overview opens.
  useEffect(() => {
    if (mode === "REALITY_OVERVIEW" && selectedId && EXPEDITION_BY_ID[selectedId]) {
      const cfg = EXPEDITION_BY_ID[selectedId];
      [cfg.arrivalImage, cfg.environmentImage].forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });
    }
  }, [mode, selectedId]);

  const handleEnterReality = useCallback((id) => {
    if (!EXPEDITION_BY_ID[id]) return;
    setExpeditionId(id);
    setMode("EXPEDITION_DESCENT");
  }, []);

  const handleDescentComplete = useCallback(() => {
    setMode("EXPEDITION_ACTIVE");
  }, []);

  const handleReturnToOrbit = useCallback(() => {
    setMode("EXPEDITION_ASCENT");
  }, []);

  const handleAscentComplete = useCallback(() => {
    setMode("REALITY_OVERVIEW");
  }, []);

  const inExpedition = mode === "EXPEDITION_ACTIVE";
  const inDescent = mode === "EXPEDITION_DESCENT";
  const inAscent = mode === "EXPEDITION_ASCENT";
  const activeExpedition = expeditionId ? EXPEDITION_BY_ID[expeditionId] : null;
  const showVoidRupture =
    (inDescent || inAscent) && activeExpedition?.kind === "void";
  // Suspend WebGL completely inside all HTML-based expeditions (Earth-616, Earth-828, Earth-10005).
  const isActive = webglOk && isVisible && docVisible && !inExpedition;
  const inHero = mode === "HERO_CINEMATIC";
  const inExplore = mode === "NEXUS_EXPLORE";
  const inApproach = mode === "REALITY_APPROACH";
  const inOverview = mode === "REALITY_OVERVIEW";
  const selectedReality = selectedId ? REALITY_BY_ID[selectedId] : null;
  const hoveredReality = hoveredId ? REALITY_BY_ID[hoveredId] : null;

  return (
    <section
      ref={sectionRef}
      aria-label="Beyond Reality — Multiverse"
      className={`${styles.section} ${reducedMotion ? styles.sectionReduced : ""}`}
    >
      <div className={styles.sticky}>
        {!webglOk && <MultiverseFallback />}

        {webglOk && (
          <div
            className={`${styles.canvasLayer} ${canvasReady ? styles.canvasReady : ""}`}
          >
            <MultiverseCanvas
              mode={mode}
              selectedId={selectedId}
              hoveredId={hoveredId}
              showVoidRupture={showVoidRupture}
              voidRuptureRef={voidRuptureRef}
              progressRef={progressRef}
              pointerRef={pointerRef}
              orbitRef={orbitRef}
              planetOrbitRef={planetOrbitRef}
              onLabelProject={handleLabelProject}
              resetTick={resetTick}
              reducedMotion={reducedMotion}
              isMobile={viewport.isMobile}
              isTablet={viewport.isTablet}
              isActive={isActive}
              onReady={() => setCanvasReady(true)}
              onContextLost={() => {
                setCanvasReady(false);
                setWebglOk(false);
              }}
              onHoverReality={setHoveredId}
              onSelectReality={handleSelectReality}
              onEntrySettled={handleEntrySettled}
              onApproachSettled={handleApproachSettled}
              onReturnSettled={handleReturnSettled}
            />
          </div>
        )}

        {/* Phase 1 typography overlay — strictly unmounted outside HERO_CINEMATIC */}
        {inHero && (
          <HeroTypography
            heroCopyRef={heroCopyRef}
            stageThreeRef={stageThreeRef}
            stageFourRef={stageFourRef}
            stageFiveRef={stageFiveRef}
            scrollHintRef={scrollHintRef}
          />
        )}

        {/* Gateway-to-Nexus handoff trigger (appears at end of Phase 1 scroll) */}
        {inHero && (
          <button
            type="button"
            onClick={enterNexus}
            className={`type-label ${nexusStyles.enterNexusBtn} ${
              showEnterNexus ? nexusStyles.visible : ""
            }`}
          >
            Enter the Multiverse Nexus
          </button>
        )}

        {/* Skip control during 3.5s Lightspeed Breach or 1.35s Planetary Jump */}
        {(mode === "NEXUS_ENTRY" || inApproach) && (
          <button
            type="button"
            onClick={mode === "NEXUS_ENTRY" ? handleEntrySettled : handleApproachSettled}
            className={`type-label ${nexusStyles.skipBtn}`}
          >
            {mode === "NEXUS_ENTRY" ? "Skip Transition" : "Skip Jump"}
          </button>
        )}

        {/* Subtle spatially anchored reality labels — expand directly beside hovered planet */}
        {inExplore && (
          <div
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}
          >
            {REALITIES.map((r) => {
              const isHover = hoveredId === r.id;
              return (
                <div
                  key={r.id}
                  ref={(el) => {
                    if (el) labelElsRef.current[r.id] = el;
                    else delete labelElsRef.current[r.id];
                  }}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    opacity: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "2px",
                    padding: isHover ? "4px 10px" : "0",
                    borderLeft: isHover ? `1.5px solid ${r.accent}` : "1.5px solid transparent",
                    background: isHover ? "rgba(5,8,13,0.72)" : "transparent",
                    whiteSpace: "nowrap",
                    transition: "background-color 200ms ease, border-color 200ms ease, padding 200ms ease",
                    willChange: "transform, opacity",
                  }}
                >
                  <span
                    className="type-label"
                    style={{
                      fontSize: "0.625rem",
                      letterSpacing: "0.26em",
                      color: isHover ? "#F2EEE4" : "rgba(198,172,124,0.88)",
                      textShadow: "0 2px 10px rgba(3,5,9,0.95)",
                    }}
                  >
                    {r.designation}
                  </span>
                  <span
                    className="type-body"
                    style={{
                      fontSize: "0.625rem",
                      letterSpacing: "0.08em",
                      color: isHover ? "#F2EEE4" : "rgba(242,238,228,0.68)",
                      textShadow: "0 2px 10px rgba(3,5,9,0.95)",
                    }}
                  >
                    {r.name}
                  </span>
                  {isHover && (
                    <span
                      className="type-label"
                      style={{
                        fontSize: "0.5rem",
                        letterSpacing: "0.24em",
                        color: r.accent,
                        marginTop: "2px",
                      }}
                    >
                      Select to Explore
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Phase 2 Nexus UI — strictly unmounted during approach, overview & return */}
        {inExplore && (
          <NexusTypography
            visible
            dimmed={hasExplored && !hoveredReality}
            hoveredReality={hoveredReality}
            headerRef={nexusHeaderRef}
          />
        )}

        {inExplore && (
          <NexusControls
            realities={REALITIES}
            visible
            selectedId={selectedId}
            hoveredId={hoveredId}
            disabled={false}
            onSelect={handleSelectReality}
            onHover={setHoveredId}
            onReset={() => setResetTick((t) => t + 1)}
            onExitNexus={exitNexus}
          />
        )}

        {/* Reality Overview — strictly mounted ONLY after camera & streaks settle */}
        {inOverview && selectedReality && (
          <RealityOverview
            reality={selectedReality}
            visible
            isApproaching={false}
            onReturn={handleReturnToNexus}
            onSkipApproach={handleApproachSettled}
            onEnterReality={handleEnterReality}
          />
        )}

        {/* Phase 3A / 3F: Earth Atmospheric Descent vs. Void Dimensional Rupture */}
        {(inDescent || inAscent) && activeExpedition && activeExpedition.kind === "void" && (
          <DimensionalRupture
            direction={inDescent ? "arrival" : "departure"}
            arrivalImage={activeExpedition.arrivalImage}
            environmentImage={activeExpedition.environmentImage}
            ruptureRef={voidRuptureRef}
            reducedMotion={reducedMotion}
            onComplete={inDescent ? handleDescentComplete : handleAscentComplete}
          />
        )}

        {(inDescent || inAscent) && activeExpedition && activeExpedition.kind !== "void" && (
          <AtmosphericDescent
            direction={inDescent ? "descent" : "ascent"}
            arrivalImage={activeExpedition.arrivalImage}
            environmentImage={activeExpedition.environmentImage}
            reducedMotion={reducedMotion}
            onComplete={inDescent ? handleDescentComplete : handleAscentComplete}
          />
        )}

        {/* Phase 3B / 3C: Destination Expeditions */}
        {inExpedition && activeExpedition?.id === "earth-616" && (
          <Earth616Expedition
            config={activeExpedition}
            reducedMotion={reducedMotion}
            onReturnToOrbit={handleReturnToOrbit}
          />
        )}
        {inExpedition && activeExpedition?.id === "earth-828" && (
          <Earth828Expedition
            config={activeExpedition}
            reducedMotion={reducedMotion}
            onReturnToOrbit={handleReturnToOrbit}
          />
        )}
        {inExpedition && activeExpedition?.id === "earth-10005" && (
          <Earth10005Expedition
            config={activeExpedition}
            reducedMotion={reducedMotion}
            onReturnToOrbit={handleReturnToOrbit}
          />
        )}
        {inExpedition && activeExpedition?.id === "earth-838" && (
          <Earth838Expedition
            config={activeExpedition}
            reducedMotion={reducedMotion}
            onReturnToOrbit={handleReturnToOrbit}
          />
        )}
        {inExpedition && activeExpedition?.id === "the-void" && (
          <VoidExpedition
            config={activeExpedition}
            reducedMotion={reducedMotion}
            onReturnToNexus={handleReturnToOrbit}
          />
        )}
      </div>
    </section>
  );
}
