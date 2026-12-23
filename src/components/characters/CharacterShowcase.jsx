"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { characters } from "../../data/characters";
import ThorLightningEffects from "./effects/ThorLightningEffects";
import SteveStarEffects from "./effects/SteveStarEffects";
import ShangChiDragonEffects from "./effects/ShangChiDragonEffects";
import LokiTimelineEffects from "./effects/LokiTimelineEffects";
import SentrySolarVoidEffects from "./effects/SentrySolarVoidEffects";
import AntManQuantumEffects from "./effects/AntManQuantumEffects";
import SamWilsonWingEffects from "./effects/SamWilsonWingEffects";
import ShuriVibraniumEffects from "./effects/ShuriVibraniumEffects";
import NamorOceanEffects from "./effects/NamorOceanEffects";
import WolverineAdamantiumEffects from "./effects/WolverineAdamantiumEffects";
import DeadpoolChaosEffects from "./effects/DeadpoolChaosEffects";
import DeadpoolAnnotations from "./effects/DeadpoolAnnotations";
import MisterFantasticElasticEffects from "./effects/MisterFantasticElasticEffects";
import InvisibleWomanForceFieldEffects from "./effects/InvisibleWomanForceFieldEffects";
import HumanTorchEffects from "./effects/HumanTorchEffects";
import TheThingEffects from "./effects/TheThingEffects";
import CyclopsEffects from "./effects/CyclopsEffects";
import MagnetoEffects from "./effects/MagnetoEffects";
import ProfessorXEffects from "./effects/ProfessorXEffects";
import GambitEffects from "./effects/GambitEffects";
import NightcrawlerEffects from "./effects/NightcrawlerEffects";
import BeastEffects from "./effects/BeastEffects";
import MystiqueEffects from "./effects/MystiqueEffects";
import WinterSoldierEffects from "./effects/WinterSoldierEffects";
import YelenaBelovaEffects from "./effects/YelenaBelovaEffects";
import RedGuardianEffects from "./effects/RedGuardianEffects";
import UsAgentEffects from "./effects/UsAgentEffects";
import GhostEffects from "./effects/GhostEffects";
import CyclopsXMenEntrance, {
  hasSeenCyclopsEntrance,
} from "./effects/CyclopsXMenEntrance";
import FactionTransition from "./transitions/FactionTransition";
import {
  hasSeenFactionTransition,
  useFactionTransition,
} from "../../hooks/useFactionTransition";
import { findFactionTransitionBetween } from "../../data/factionTransitions";
import DeadpoolFourthWallTransition, {
  hasSeenDeadpoolIntro,
} from "./effects/DeadpoolFourthWallTransition";
import DeadpoolBreakupTransition, {
  hasSeenDeadpoolBreakup,
} from "./effects/DeadpoolBreakupTransition";
import CharacterSelector from "./CharacterSelector";
import styles from "./CharacterShowcase.module.css";

function preloadImageUrl(src) {
  if (!src || typeof window === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

function getRenderSrc(renderAsset) {
  if (!renderAsset) return null;
  return typeof renderAsset === "string" ? renderAsset : renderAsset.src;
}

function preloadCharacterAssets(character) {
  if (!character) return Promise.resolve();
  const tasks = [
    preloadImageUrl(character.effects?.environment),
    preloadImageUrl(getRenderSrc(character.images?.render)),
  ];
  return Promise.all(tasks);
}

function usePosterMotion(stage, characterId) {
  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    const media = gsap.matchMedia(root);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      timeline
        .fromTo("[data-env]", { opacity: 0.25 }, { opacity: 1, duration: 0.42 }, 0)
        .fromTo("[data-light]", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
        .fromTo("[data-word]", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2);

      if (root.querySelector("[data-ink]")) {
        timeline.fromTo(
          "[data-ink]",
          { clipPath: "inset(0 0 100% 0)", opacity: 0.25 },
          { clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 0.6 },
          0.3
        );
      }

      timeline
        .fromTo("[data-figure]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7 }, 0.4)
        .fromTo("[data-title]", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.08 }, 0.6)
        .fromTo("[data-detail]", { opacity: 0, y: 7 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05 }, 0.9);

      const pulseTarget = root.querySelector(
        "[data-storm-pulse], [data-mjolnir-pulse], [data-rings-pulse], [data-palm-pulse], [data-solar-pulse], [data-shield-pulse], [data-vibranium-pulse], [data-ocean-pulse], [data-claw-pulse]"
      );
      let pulseTween;
      if (pulseTarget) {
        const isMjolnir = pulseTarget.hasAttribute("data-mjolnir-pulse");
        const isRings = pulseTarget.hasAttribute("data-rings-pulse");
        const isPalm = pulseTarget.hasAttribute("data-palm-pulse");
        const isSolar = pulseTarget.hasAttribute("data-solar-pulse");
        const isShield = pulseTarget.hasAttribute("data-shield-pulse");
        const isVibranium = pulseTarget.hasAttribute("data-vibranium-pulse");
        const isOcean = pulseTarget.hasAttribute("data-ocean-pulse");
        const isClaw = pulseTarget.hasAttribute("data-claw-pulse");
        pulseTween = gsap.fromTo(
          pulseTarget,
          {
            opacity: isMjolnir ? 0.2 : isRings ? 0.34 : isPalm ? 0.42 : isSolar ? 0.62 : isShield ? 0.34 : isVibranium ? 0.38 : isOcean ? 0.42 : isClaw ? 0.32 : 0.38,
            scale: isMjolnir ? 0.96 : isRings ? 0.97 : isPalm ? 0.96 : isSolar ? 0.98 : isShield ? 0.98 : isVibranium ? 0.98 : isOcean ? 0.98 : isClaw ? 0.99 : 0.92,
          },
          {
            opacity: isMjolnir ? 0.86 : isRings ? 0.86 : isPalm ? 0.94 : isSolar ? 0.96 : isShield ? 0.84 : isVibranium ? 0.9 : isOcean ? 0.92 : isClaw ? 0.88 : 0.88,
            scale: isMjolnir ? 1.04 : isRings ? 1.03 : isPalm ? 1.03 : isSolar ? 1.02 : isShield ? 1.02 : isVibranium ? 1.02 : isOcean ? 1.02 : isClaw ? 1.01 : 1.06,
            duration: isMjolnir ? 3.8 : isRings ? 3.6 : isPalm ? 4.2 : isSolar ? 4.6 : isShield ? 4 : isVibranium ? 4.2 : isOcean ? 4.8 : isClaw ? 4.4 : 3.4,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: 1.3,
            paused: true,
          }
        );
      }

      const slipstream = root.querySelector("[data-slipstream]");
      if (slipstream) {
        timeline.from("[data-airflow]", { opacity: 0, duration: 0.65 }, 0.52)
          .from("[data-wing-light]", { opacity: 0, duration: 0.58 }, 0.68);
        pulseTween = gsap.fromTo(slipstream, { strokeDashoffset: 0 }, {
          strokeDashoffset: -108, duration: 5.8, repeatDelay: 1.6, repeat: -1,
          delay: 1.5, ease: "sine.inOut", paused: true,
        });
      }

      let visible = false;
      const sync = () => {
        const paused = !visible || document.hidden;
        timeline.paused(paused);
        if (pulseTween) pulseTween.paused(paused);
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(root);
      document.addEventListener("visibilitychange", sync);
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        if (pulseTween) pulseTween.kill();
      };
    });

    media.add(
      "(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const layers = [...root.querySelectorAll("[data-depth]")].map((el) => ({
          strength: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.65, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.65, ease: "power3.out" }),
        }));
        function shift(x, y) {
          for (const layer of layers) {
            layer.x(x * layer.strength);
            layer.y(y * layer.strength);
          }
        }
        function move(event) {
          if (event.pointerType === "touch") return;
          const bounds = root.getBoundingClientRect();
          shift(
            (2 * (event.clientX - bounds.left)) / bounds.width - 1,
            (2 * (event.clientY - bounds.top)) / bounds.height - 1
          );
        }
        const reset = () => shift(0, 0);
        root.addEventListener("pointermove", move);
        root.addEventListener("pointerleave", reset);
        return () => {
          root.removeEventListener("pointermove", move);
          root.removeEventListener("pointerleave", reset);
        };
      }
    );

    return () => media.revert();
  }, [stage, characterId]);
}

export default function CharacterShowcase({
  initialCharacterId,
  previewTransitionId = null,
}) {
  const defaultId = initialCharacterId || characters[0].id;
  const {
    activeTransition: activeFactionTransition,
    isPreview: isFactionPreview,
    startTransition: startFactionTransition,
    completeTransition: completeFactionTransition,
    cancelTransition: cancelFactionTransition,
  } = useFactionTransition({ previewTransitionId });
  const pendingFactionDestRef = useRef(null);
  const [selectedId, setSelectedId] = useState(defaultId);
  const selectedIndex = Math.max(
    0,
    characters.findIndex((item) => item.id === selectedId)
  );
  const selectedCharacter = characters[selectedIndex] || characters[0];

  const [hijackActive, setHijackActive] = useState(false);
  const [introSeen, setIntroSeen] = useState(false);
  const [breakupActive, setBreakupActive] = useState(false);
  const [breakupSeen, setBreakupSeen] = useState(false);
  const [postBreakupNote, setPostBreakupNote] = useState(null);
  const [justHijacked, setJustHijacked] = useState(false);
  const [deadpoolNote, setDeadpoolNote] = useState(null);
  const [invisibleActive, setInvisibleActive] = useState(false);
  const [mystiqueIdentity, setMystiqueIdentity] = useState(null);
  const [cyclopsIntroActive, setCyclopsIntroActive] = useState(false);
  const [cyclopsIntroSeen, setCyclopsIntroSeen] = useState(false);
  const postNoteTimerRef = useRef(null);

  // Safely read sessionStorage flags on client mount without synchronous effect state update.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (hasSeenDeadpoolIntro()) setIntroSeen(true);
      if (hasSeenDeadpoolBreakup()) setBreakupSeen(true);
      if (hasSeenCyclopsEntrance()) setCyclopsIntroSeen(true);
    });
    return () => {
      window.cancelAnimationFrame(id);
      if (postNoteTimerRef.current) {
        window.clearTimeout(postNoteTimerRef.current);
      }
    };
  }, []);

  const stage = useRef(null);
  const switchingRef = useRef(false);
  const pendingIdRef = useRef(null);
  const exitTimelineRef = useRef(null);

  usePosterMotion(stage, selectedCharacter.id);

  // Quietly preload only adjacent characters (prev/next) — never the full 21-character roster.
  useEffect(() => {
    const idx = characters.findIndex((item) => item.id === selectedCharacter.id);
    if (idx === -1) return;
    if (idx > 0) preloadCharacterAssets(characters[idx - 1]);
    if (idx < characters.length - 1) preloadCharacterAssets(characters[idx + 1]);
  }, [selectedCharacter.id]);

  // Clean up any in-flight exit transition on unmount.
  useEffect(() => {
    return () => {
      if (exitTimelineRef.current) {
        exitTimelineRef.current.kill();
        exitTimelineRef.current = null;
      }
    };
  }, []);

  const handleCharacterSelect = useCallback(
    (nextId, options = {}) => {
      const targetCharacter = characters.find((item) => item.id === nextId);
      if (!targetCharacter) return;

      // Ignore redundant clicks on the active character when not mid-transition.
      if (nextId === selectedId && !switchingRef.current) return;

      // Intercept first sequential Wolverine -> Deadpool transition for the fourth-wall hijack.
      if (
        !options.bypassHijack &&
        selectedId === "wolverine" &&
        nextId === "deadpool" &&
        !introSeen &&
        !hijackActive
      ) {
        setHijackActive(true);
        return;
      }

      // Intercept first sequential Deadpool -> Mister Fantastic exit for the breakup experience.
      if (
        !options.bypassHijack &&
        selectedId === "deadpool" &&
        nextId === "mister-fantastic" &&
        !breakupSeen &&
        !breakupActive
      ) {
        setBreakupActive(true);
        return;
      }

      // Intercept first sequential The Thing -> Cyclops transition for the X-Men signal entrance.
      if (
        !options.bypassHijack &&
        selectedId === "the-thing" &&
        nextId === "cyclops" &&
        !cyclopsIntroSeen &&
        !cyclopsIntroActive
      ) {
        setCyclopsIntroActive(true);
        return;
      }

      // Intercept first sequential Mystique -> Winter Soldier transition (Operation New Dawn).
      if (!options.bypassHijack && !activeFactionTransition) {
        const factionCfg = findFactionTransitionBetween(selectedId, nextId);
        if (factionCfg && !hasSeenFactionTransition(factionCfg.sessionStorageKey)) {
          preloadCharacterAssets(targetCharacter);
          pendingFactionDestRef.current = nextId;
          setMystiqueIdentity(null);
          startFactionTransition(factionCfg);
          return;
        }
      }

      if (selectedId === "deadpool" && nextId !== "deadpool") {
        setDeadpoolNote("Wow. That was a short relationship.");
      } else if (nextId !== "deadpool") {
        setDeadpoolNote(null);
      }
      if (selectedId === "invisible-woman" && nextId !== "invisible-woman") {
        setInvisibleActive(false);
      }
      if (selectedId === "mystique" && nextId !== "mystique") {
        setMystiqueIdentity(null);
      }

      const root = stage.current;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion || !root) {
        if (exitTimelineRef.current) {
          exitTimelineRef.current.kill();
          exitTimelineRef.current = null;
        }
        switchingRef.current = false;
        pendingIdRef.current = null;
        setSelectedId(nextId);
        return;
      }

      // If user clicks rapidly during exit, keep only the latest target (no queue).
      if (switchingRef.current) {
        if (nextId === selectedId) {
          if (exitTimelineRef.current) {
            exitTimelineRef.current.kill();
            exitTimelineRef.current = null;
          }
          switchingRef.current = false;
          pendingIdRef.current = null;
          gsap.to(
            root.querySelectorAll(
              "[data-env], [data-light], [data-word], [data-ink], [data-figure], [data-title], [data-detail]"
            ),
            { opacity: 1, y: 0, yPercent: 0, duration: 0.25, ease: "power2.out" }
          );
          return;
        }
        pendingIdRef.current = nextId;
        preloadCharacterAssets(targetCharacter);
        return;
      }

      switchingRef.current = true;
      pendingIdRef.current = nextId;

      // Start bounded preload immediately while the exit animation runs.
      const preloadReady = Promise.race([
        preloadCharacterAssets(targetCharacter),
        new Promise((resolve) => setTimeout(resolve, 420)),
      ]);

      const exitTargets = root.querySelectorAll(
        "[data-figure], [data-word], [data-ink], [data-light], [data-title], [data-detail]"
      );
      const envTarget = root.querySelector("[data-env]");

      const exitDone = new Promise((resolve) => {
        const tl = gsap.timeline({
          onComplete: () => {
            exitTimelineRef.current = null;
            resolve();
          },
        });
        exitTimelineRef.current = tl;
        tl.to(
          exitTargets,
          {
            opacity: 0,
            y: -8,
            duration: 0.26,
            ease: "power2.in",
          },
          0
        );
        if (envTarget) {
          tl.to(envTarget, { opacity: 0.18, duration: 0.28, ease: "power2.in" }, 0);
        }
      });

      Promise.all([exitDone, preloadReady]).then(() => {
        const finalId = pendingIdRef.current;
        switchingRef.current = false;
        pendingIdRef.current = null;
        if (finalId && finalId !== selectedId) {
          setSelectedId(finalId);
        }
      });
    },
    [
      selectedId,
      introSeen,
      hijackActive,
      breakupSeen,
      breakupActive,
      cyclopsIntroSeen,
      cyclopsIntroActive,
      activeFactionTransition,
      startFactionTransition,
    ]
  );

  const prepareMisterFantasticAssets = useCallback(() => {
    const mf = characters.find((item) => item.id === "mister-fantastic");
    if (mf) preloadCharacterAssets(mf);
  }, []);

  const handleBreakupStay = useCallback(() => {
    setBreakupActive(false);
    setBreakupSeen(true);
    setDeadpoolNote("They always come back.");
  }, []);

  const handleBreakupProceed = useCallback(() => {
    setBreakupActive(false);
    setBreakupSeen(true);
    setSelectedId("mister-fantastic");
    setPostBreakupNote(
      "P.S. He stretches. I regenerate. Clearly, I have better health insurance. — DP"
    );
    if (postNoteTimerRef.current) window.clearTimeout(postNoteTimerRef.current);
    postNoteTimerRef.current = window.setTimeout(() => {
      setPostBreakupNote(null);
    }, 3400);
  }, []);

  const handleBreakupSkip = useCallback(() => {
    setBreakupActive(false);
    setBreakupSeen(true);
    setSelectedId("mister-fantastic");
  }, []);

  const deadpoolIndex = characters.findIndex((item) => item.id === "deadpool");
  const prepareDeadpoolAssets = useCallback(() => {
    const dp = characters.find((item) => item.id === "deadpool");
    if (dp) preloadCharacterAssets(dp);
  }, []);

  const handleHijackComplete = useCallback(() => {
    setHijackActive(false);
    setIntroSeen(true);
    setJustHijacked(true);
    setDeadpoolNote("You're welcome. Maximum effort!");
    setSelectedId("deadpool");
  }, []);

  const handleHijackSkip = useCallback(() => {
    setHijackActive(false);
    setIntroSeen(true);
    setJustHijacked(false);
    setDeadpoolNote("Finally, the interesting one.");
    setSelectedId("deadpool");
  }, []);

  const isDeadpool = selectedCharacter.id === "deadpool";
  const defaultDeadpoolMessage = justHijacked
    ? "You're welcome. Maximum effort!"
    : "Finally, the interesting one.";

  const {
    name,
    title,
    realName,
    actor,
    description,
    abilities,
    images,
    theme,
    effects = {},
  } = selectedCharacter;

  const words = name.trim().split(/\s+/);
  const emphasis = effects.headingEmphasis || words.pop();
  const prefix = effects.headingPrefix ?? words.join(" ");
  const isSingleWord = Boolean(effects.singleWord || !prefix);

  const isMystique = selectedCharacter.id === "mystique";
  const mystiqueTargetChar =
    isMystique && mystiqueIdentity
      ? characters.find((item) => item.id === mystiqueIdentity) || null
      : null;
  const activeFigureRender = mystiqueTargetChar?.images?.render || images.render;
  const activeFigureAspect = mystiqueTargetChar?.effects?.aspectRatio || effects.aspectRatio;
  const activeFigureFocus = mystiqueTargetChar
    ? mystiqueTargetChar.id === "wolverine"
      ? "72%"
      : "71%"
    : effects.position;
  const activeFigureScale = mystiqueTargetChar
    ? mystiqueTargetChar.id === "wolverine"
      ? 0.9
      : mystiqueTargetChar.id === "magneto"
        ? 0.96
        : 1.04
    : effects.scale;
  const activeFigureAlt = mystiqueTargetChar
    ? `${name} disguised as ${mystiqueTargetChar.name}`
    : name;

  const stageStyles = {
    "--accent": theme.primary,
    "--gold": theme.secondary,
    "--base": theme.background,
    "--light": theme.glow,
    "--focus": activeFigureFocus,
    "--figure-scale": activeFigureScale,
    "--energy": effects.intensity,
    "--valley": effects.environment ? `url("${effects.environment}")` : "none",
    ...(activeFigureAspect ? { "--figure-aspect": activeFigureAspect } : {}),
    ...(effects.envOpacity !== undefined ? { "--env-opacity": effects.envOpacity } : {}),
    ...(effects.envMask ? { "--env-mask": effects.envMask } : {}),
    ...(effects.wordTop ? { "--word-top": effects.wordTop } : {}),
    ...(effects.wordLeft ? { "--word-left": effects.wordLeft } : {}),
    ...(effects.wordSize ? { "--word-size": effects.wordSize } : {}),
    ...(effects.figureMask ? { "--figure-mask": effects.figureMask } : {}),
    ...(effects.singleWordSize ? { "--single-word-size": effects.singleWordSize } : {}),
    ...(effects.lastLineScale ? { "--last-line-scale": effects.lastLineScale } : {}),
    ...(theme.prefixGradient ? { "--prefix-gradient": theme.prefixGradient } : {}),
    ...(theme.metalGradient ? { "--metal-gradient": theme.metalGradient } : {}),
    ...(theme.wordmarkColor ? { "--word-color": theme.wordmarkColor } : {}),
    ...(theme.diamondColor ? { "--diamond-color": theme.diamondColor } : {}),
    ...(theme.rimDropShadow ? { "--rim-filter": theme.rimDropShadow } : {}),
    ...(theme.vignetteColor ? { "--vignette": theme.vignetteColor } : {}),
    ...(theme.groundGlow ? { "--ground-glow": theme.groundGlow } : {}),
    ...(theme.borderColor ? { "--credits-border": theme.borderColor } : {}),
    ...(theme.descriptionColor ? { "--desc-color": theme.descriptionColor } : {}),
    ...(theme.abilityColor ? { "--ability-color": theme.abilityColor } : {}),
  };

  return (
    <div className={styles.showcaseShell}>
      <section
        ref={stage}
        aria-labelledby="character-name"
        className={styles.poster}
        data-effect={effects.effectComponent}
        style={stageStyles}
      >
        <div aria-hidden="true" className={styles.scenery}>
          <div data-env className={styles.valley} />
          <div data-light data-depth="-5" className={styles.light} />
          <div
            key={`word-${selectedCharacter.id}`}
            data-word
            data-depth="-8"
            className={styles.word}
          >
            {selectedCharacter.displayWord || emphasis}
          </div>
          {effects.effectComponent === "thor-lightning" ? (
            <ThorLightningEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "steve-shattered-star" ? (
            <SteveStarEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "shang-chi-dragon" ? (
            <ShangChiDragonEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "loki-timelines" ? (
            <LokiTimelineEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "sentry-solar-void" ? (
            <SentrySolarVoidEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "ant-man-quantum" ? (
            <AntManQuantumEffects
              key={`fx-${selectedCharacter.id}`}
              renderSrc={getRenderSrc(images.render)}
            />
          ) : effects.effectComponent === "vibranium-wings" ? (
            <SamWilsonWingEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "shuri-vibranium" ? (
            <ShuriVibraniumEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "namor-ocean" ? (
            <NamorOceanEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "wolverine-adamantium" ? (
            <WolverineAdamantiumEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "deadpool-chaos" ? (
            <DeadpoolChaosEffects key={`fx-${selectedCharacter.id}`} />
          ) : effects.effectComponent === "mister-fantastic-elastic" ? (
            <MisterFantasticElasticEffects key={`fx-${selectedCharacter.id}`} />
          ) : (
            effects.motif && (
              <div
                key={`fx-${selectedCharacter.id}`}
                data-ink
                data-depth="11"
                className={styles.ink}
                style={{ backgroundImage: `url("${effects.motif}")` }}
              />
            )
          )}
          <div className={styles.ground} />
        </div>
        <div
          className={styles.figure}
          data-depth={effects.effectComponent === "nightcrawler-shadows" ? undefined : "4"}
          data-nc-pos={effects.effectComponent === "nightcrawler-shadows" ? "" : undefined}
        >
          {effects.effectComponent === "nightcrawler-shadows" ? (
            <div data-nc-scale className={styles.ncScaleWrap}>
              <div data-depth="4" className={styles.ncParallaxWrap}>
                <div key={`fig-${selectedCharacter.id}`} data-figure>
                  <Image
                    src={images.render}
                    alt={name}
                    fill
                    preload={selectedCharacter.id === defaultId}
                    sizes="(max-width: 639px) min(70vw, 262px), min(48vw, 46svh)"
                    className={styles.render}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div key={`fig-${selectedCharacter.id}`} data-figure>
            {effects.effectComponent === "vibranium-wings" && <SamWilsonWingEffects />}
            {effects.effectComponent === "invisible-woman-field" && (
              <Image
                src={images.render}
                alt=""
                aria-hidden="true"
                data-sue-ghost
                fill
                sizes="(max-width: 639px) min(70vw, 262px), min(48vw, 46svh)"
                className={styles.sueGhost}
              />
            )}
            {effects.effectComponent === "the-thing-stone" && images.smashRender && (
              <Image
                src={images.smashRender}
                alt=""
                aria-hidden="true"
                data-thing-smash
                fill
                sizes="(max-width: 639px) min(74vw, 280px), min(52vw, 50svh)"
                className={styles.thingSmashRender}
              />
            )}
            {effects.effectComponent === "ghost-phase" && (
              <>
                <Image
                  src={activeFigureRender}
                  alt=""
                  aria-hidden="true"
                  data-ghost-echo="far"
                  fill
                  sizes="(max-width: 639px) min(70vw, 262px), min(48vw, 46svh)"
                  className={styles.ghostEchoFar}
                />
                <Image
                  src={activeFigureRender}
                  alt=""
                  aria-hidden="true"
                  data-ghost-echo="near"
                  fill
                  sizes="(max-width: 639px) min(70vw, 262px), min(48vw, 46svh)"
                  className={styles.ghostEchoNear}
                />
                <Image
                  src={activeFigureRender}
                  alt=""
                  aria-hidden="true"
                  data-ghost-echo="frag"
                  fill
                  sizes="(max-width: 639px) min(70vw, 262px), min(48vw, 46svh)"
                  className={styles.ghostEchoFrag}
                />
              </>
            )}
            <Image
              src={activeFigureRender}
              alt={activeFigureAlt}
              data-sue-render={effects.effectComponent === "invisible-woman-field" ? "" : undefined}
              data-thing-stand={effects.effectComponent === "the-thing-stone" ? "" : undefined}
              data-mys-render={effects.effectComponent === "mystique-mirrors" ? "" : undefined}
              data-ghost-primary={effects.effectComponent === "ghost-phase" ? "" : undefined}
              fill
              unoptimized={effects.effectComponent === "vibranium-wings"}
              preload={selectedCharacter.id === defaultId}
              sizes="(max-width: 639px) min(70vw, 262px), min(48vw, 46svh)"
              className={styles.render}
            />
            {effects.effectComponent === "mystique-mirrors" && (
              <div aria-hidden="true" data-mys-scale-veil className={styles.mystiqueScaleVeil} />
            )}
            {effects.effectComponent === "winter-soldier-hydra" && (
              <svg
                aria-hidden="true"
                viewBox="0 0 684 1797"
                fill="none"
                className={styles.vibraniumArmGlint}
              >
                <defs>
                  <linearGradient id="bucky-arm-sheen" x1="520" y1="320" x2="650" y2="960" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F2EEE4" stopOpacity="0" />
                    <stop offset="32%" stopColor="#C6AC7C" stopOpacity="0.64" />
                    <stop offset="56%" stopColor="#F2EEE4" stopOpacity="0.46" />
                    <stop offset="100%" stopColor="#C6AC7C" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Localized metallic sheen strictly along Bucky's vibranium left arm */}
                <path
                  d="M558 346 C598 468, 622 612, 628 790 L612 918"
                  stroke="url(#bucky-arm-sheen)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <path
                  d="M542 404 C572 522, 594 654, 600 818"
                  stroke="#A8ADB4"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.48"
                />
              </svg>
            )}
            {effects.effectComponent === "red-guardian-star" && (
              <svg
                aria-hidden="true"
                viewBox="0 0 776 1600"
                fill="none"
                className={styles.guardianShieldGlint}
              >
                <defs>
                  <linearGradient id="guardian-shield-sheen" x1="40" y1="480" x2="180" y2="860" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                    <stop offset="45%" stopColor="#F2EEE4" stopOpacity="0.58" />
                    <stop offset="72%" stopColor="#B91C1C" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Localized metallic glint strictly along Red Guardian's right-arm shield rim */}
                <path
                  d="M126 488 C58 560, 42 708, 78 836"
                  stroke="url(#guardian-shield-sheen)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </svg>
            )}
            {effects.effectComponent === "us-agent-shield" && (
              <svg
                aria-hidden="true"
                viewBox="0 0 738 1600"
                fill="none"
                className={styles.agentShieldGlint}
              >
                <defs>
                  <linearGradient id="agent-shield-sheen" x1="36" y1="430" x2="176" y2="850" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#B8B5AC" stopOpacity="0" />
                    <stop offset="46%" stopColor="#F2EEE4" stopOpacity="0.6" />
                    <stop offset="72%" stopColor="#A52A32" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#B8B5AC" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Localized metallic sheen strictly along John Walker's right-arm shield */}
                <path
                  d="M126 442 C52 536, 36 704, 78 838"
                  stroke="url(#agent-shield-sheen)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.68"
                />
              </svg>
            )}
            {effects.effectComponent === "steve-shattered-star" && (
              <svg
                aria-hidden="true"
                data-mjolnir-pulse
                viewBox="0 0 120 120"
                fill="none"
                className={styles.mjolnirArc}
              >
                <defs>
                  <radialGradient id="mjolnir-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.48" />
                    <stop offset="45%" stopColor="#3B82F6" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="56" cy="54" r="46" fill="url(#mjolnir-core)" />
                <path d="M22 44 L36 38 L44 22 L56 14" stroke="#E0F2FE" strokeWidth="1.4" strokeLinecap="round" opacity="0.88" />
                <path d="M36 38 L28 56 L36 72 L24 88" stroke="#60A5FA" strokeWidth="1.3" strokeLinecap="round" opacity="0.82" />
                <path d="M44 22 L66 32 L78 26" stroke="#E0F2FE" strokeWidth="1.1" strokeLinecap="round" opacity="0.72" />
                <path d="M62 66 L76 58 L84 74" stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" opacity="0.74" />
              </svg>
            )}
            {effects.effectComponent === "shang-chi-dragon" && (
              <svg
                aria-hidden="true"
                data-rings-pulse
                viewBox="0 0 220 380"
                fill="none"
                className={styles.tenRingsAura}
              >
                <defs>
                  <radialGradient id="shang-ring-left" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFE2A3" stopOpacity="0.45" />
                    <stop offset="48%" stopColor="#FFB52E" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#B91C24" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="shang-ring-right" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFE2A3" stopOpacity="0.45" />
                    <stop offset="48%" stopColor="#FFB52E" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#B91C24" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Energy halos aligned strictly to Shang-Chi's actual worn Ten Rings */}
                <ellipse cx="44" cy="176" rx="34" ry="44" fill="url(#shang-ring-left)" />
                <ellipse cx="176" cy="172" rx="34" ry="44" fill="url(#shang-ring-right)" />
                {/* Flowing curved golden energy wisps around the forearms (not duplicate physical rings) */}
                <path
                  d="M20 156 C8 176, 12 204, 34 218"
                  stroke="#FFE2A3"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <path
                  d="M200 152 C212 172, 208 202, 186 214"
                  stroke="#FFE2A3"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <path
                  d="M68 158 C80 176, 76 196, 60 206"
                  stroke="#FFB52E"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  opacity="0.6"
                />
                <path
                  d="M152 154 C140 174, 144 194, 160 204"
                  stroke="#FFB52E"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </svg>
            )}
            {effects.effectComponent === "loki-timelines" && (
              <svg
                aria-hidden="true"
                data-palm-pulse
                viewBox="0 0 827 1180"
                fill="none"
                className={styles.lokiPalmAura}
              >
                <defs>
                  <radialGradient id="loki-palm-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.92" />
                    <stop offset="28%" stopColor="#39FF88" stopOpacity="0.52" />
                    <stop offset="62%" stopColor="#22B8CF" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Delicate timeline strands converging directly into Loki's raised palm (534, 326) */}
                <path d="M827 180 C710 218, 622 284, 534 326" stroke="#39FF88" strokeWidth="1.9" strokeLinecap="round" opacity="0.76" />
                <path d="M827 290 C705 298, 610 314, 534 326" stroke="#A7F3D0" strokeWidth="1.4" strokeLinecap="round" opacity="0.82" />
                <path d="M780 96 C688 188, 608 264, 534 326" stroke="#22B8CF" strokeWidth="1.5" strokeLinecap="round" opacity="0.68" />
                <path d="M720 436 C648 396, 592 356, 534 326" stroke="#C6AC7C" strokeWidth="1.2" strokeLinecap="round" opacity="0.56" />
                {/* Compact emerald energy core — never obscures Loki's fingers */}
                <circle cx="534" cy="326" r="54" fill="url(#loki-palm-core)" />
                <circle cx="534" cy="326" r="8" fill="#A7F3D0" opacity="0.85" />
                <circle cx="520" cy="310" r="2.2" fill="#C6AC7C" opacity="0.75" />
                <circle cx="552" cy="316" r="1.8" fill="#A7F3D0" opacity="0.8" />
              </svg>
            )}
            {effects.effectComponent === "vibranium-wings" && (
              <svg
                aria-hidden="true"
                data-shield-pulse
                viewBox="0 0 828 1319"
                fill="none"
                className={styles.shieldArcAura}
              >
                <defs>
                  <linearGradient id="sam-shield-glint" x1="650" y1="390" x2="770" y2="830" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="35%" stopColor="#E5E7EB" stopOpacity="0.82" />
                    <stop offset="68%" stopColor="#C41E3A" stopOpacity="0.58" />
                    <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M666 400 C786 462, 818 680, 728 848"
                  stroke="url(#sam-shield-glint)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M642 436 C746 492, 774 674, 704 820"
                  stroke="#7DD3FC"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.52"
                />
              </svg>
            )}
            {effects.effectComponent === "shuri-vibranium" && (
              <svg
                aria-hidden="true"
                data-vibranium-pulse
                viewBox="0 0 828 1108"
                fill="none"
                className={styles.vibraniumSuitAura}
              >
                <defs>
                  <radialGradient id="shuri-claw-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#D8B4FE" stopOpacity="0.62" />
                    <stop offset="46%" stopColor="#A855F7" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Chest kinetic storage glow */}
                <ellipse cx="445" cy="316" rx="56" ry="44" fill="url(#shuri-claw-glow)" opacity="0.65" />
                {/* Lowered left claw glow */}
                <circle cx="192" cy="560" r="48" fill="url(#shuri-claw-glow)" opacity="0.72" />
                {/* Raised right claw glow */}
                <circle cx="670" cy="292" r="48" fill="url(#shuri-claw-glow)" opacity="0.78" />
                {/* Tapered violet kinetic claw wisps */}
                <path d="M168 588 C154 606, 148 622, 146 638" stroke="#D8B4FE" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
                <path d="M694 268 C714 252, 730 246, 746 244" stroke="#D8B4FE" strokeWidth="1.6" strokeLinecap="round" opacity="0.74" />
                <path d="M688 308 C710 314, 728 320, 740 328" stroke="#A855F7" strokeWidth="1.3" strokeLinecap="round" opacity="0.62" />
              </svg>
            )}
            {effects.effectComponent === "namor-ocean" && (
              <svg
                aria-hidden="true"
                data-ocean-pulse
                viewBox="0 0 827 1168"
                fill="none"
                className={styles.namorSpearAura}
              >
                <defs>
                  <radialGradient id="namor-spear-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.62" />
                    <stop offset="45%" stopColor="#14B8A6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#064E50" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Jade vibranium spear tip glint (64, 128) */}
                <ellipse cx="64" cy="128" rx="44" ry="86" transform="rotate(-10 64 128)" fill="url(#namor-spear-core)" opacity="0.72" />
                <path d="M28 52 C42 98, 56 154, 72 222" stroke="#67E8F9" strokeWidth="1.5" strokeLinecap="round" opacity="0.72" />
                {/* Subtle pale-cyan water wisps trailing ankle wings */}
                <path d="M214 972 C240 996, 250 1018, 242 1044" stroke="#CCFBF1" strokeWidth="1.3" strokeLinecap="round" opacity="0.58" />
                <path d="M674 998 C652 1020, 646 1042, 654 1068" stroke="#CCFBF1" strokeWidth="1.3" strokeLinecap="round" opacity="0.58" />
              </svg>
            )}
            {effects.effectComponent === "wolverine-adamantium" && (
              <svg
                aria-hidden="true"
                data-claw-pulse
                viewBox="0 0 1063 1080"
                fill="none"
                className={styles.wolverineClawAura}
              >
                {/* Left hand adamantium claw specular glints */}
                <path d="M126 544 L42 688" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />
                <path d="M148 564 L74 718" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" opacity="0.76" />
                <path d="M174 580 L114 732" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" opacity="0.68" />
                {/* Right hand adamantium claw specular glints */}
                <path d="M978 588 L1042 754" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />
                <path d="M956 600 L1012 778" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" opacity="0.76" />
                <path d="M936 610 L984 788" stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round" opacity="0.68" />
              </svg>
            )}
            {effects.effectComponent === "gambit-kinetic" && (
              <svg
                aria-hidden="true"
                data-gambit-hand
                viewBox="0 0 828 1527"
                fill="none"
                className={styles.gambitHandAura}
              >
                <defs>
                  <radialGradient id="gambit-hand-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF1F7" stopOpacity="0.85" />
                    <stop offset="28%" stopColor="#F472B6" stopOpacity="0.5" />
                    <stop offset="62%" stopColor="#DB2777" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#581C87" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Anchored strictly to Gambit's raised right hand / charged card (x:101, y:174) */}
                <circle cx="101" cy="174" r="78" fill="url(#gambit-hand-core)" opacity="0.72" />
                <circle cx="101" cy="174" r="18" fill="#FFF1F7" opacity="0.48" />
                {/* Organic unstable kinetic tendrils curling from the held card */}
                <path d="M74 152 C52 134, 46 112, 58 92" stroke="#F472B6" strokeWidth="1.8" strokeLinecap="round" opacity="0.78" />
                <path d="M128 154 C146 128, 162 114, 178 106" stroke="#FFF1F7" strokeWidth="1.4" strokeLinecap="round" opacity="0.72" />
                <path d="M84 198 C66 218, 48 232, 34 252" stroke="#DB2777" strokeWidth="1.5" strokeLinecap="round" opacity="0.68" />
                <path d="M124 196 C144 212, 166 218, 188 214" stroke="#F472B6" strokeWidth="1.3" strokeLinecap="round" opacity="0.64" />
                {/* Sparse kinetic sparks near the hand */}
                <circle cx="62" cy="116" r="2.2" fill="#FFF1F7" opacity="0.82" />
                <circle cx="148" cy="126" r="2" fill="#F472B6" opacity="0.85" />
                <circle cx="72" cy="224" r="1.8" fill="#FFF1F7" opacity="0.74" />
                <circle cx="156" cy="204" r="2" fill="#DB2777" opacity="0.8" />
              </svg>
            )}
          </div>
          )}
        </div>
        {effects.effectComponent === "steve-shattered-star" && (
          <div aria-hidden="true" className={styles.battleHaze} />
        )}
        {effects.effectComponent === "deadpool-chaos" && (
          <DeadpoolAnnotations
            key={`note-${selectedCharacter.id}`}
            message={deadpoolNote || defaultDeadpoolMessage}
          />
        )}
        {selectedCharacter.id === "mister-fantastic" && postBreakupNote && (
          <DeadpoolAnnotations key="dp-post-breakup" message={postBreakupNote} />
        )}
        {effects.effectComponent === "invisible-woman-field" && (
          <InvisibleWomanForceFieldEffects
            key={`fx-iw-${selectedCharacter.id}`}
            invisibleActive={invisibleActive}
            onToggleInvisibility={() => setInvisibleActive((prev) => !prev)}
          />
        )}
        {effects.effectComponent === "human-torch-inferno" && (
          <HumanTorchEffects key={`fx-ht-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "the-thing-stone" && (
          <TheThingEffects key={`fx-tt-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "cyclops-optic" && (
          <CyclopsEffects
            key={`fx-cyc-${selectedCharacter.id}`}
            onReplayEntrance={() => setCyclopsIntroActive(true)}
          />
        )}
        {effects.effectComponent === "magneto-magnetic" && (
          <MagnetoEffects key={`fx-mag-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "professor-x-cerebro" && (
          <ProfessorXEffects key={`fx-px-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "gambit-kinetic" && (
          <GambitEffects key={`fx-gam-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "nightcrawler-shadows" && (
          <NightcrawlerEffects key={`fx-nc-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "beast-genome" && (
          <BeastEffects key={`fx-beast-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "mystique-mirrors" && (
          <MystiqueEffects
            key={`fx-mys-${selectedCharacter.id}`}
            assumedId={mystiqueIdentity}
            onAssumeIdentity={setMystiqueIdentity}
          />
        )}
        {effects.effectComponent === "winter-soldier-hydra" && (
          <WinterSoldierEffects key={`fx-ws-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "yelena-widow" && (
          <YelenaBelovaEffects key={`fx-yb-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "red-guardian-star" && (
          <RedGuardianEffects key={`fx-rg-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "us-agent-shield" && (
          <UsAgentEffects key={`fx-ua-${selectedCharacter.id}`} />
        )}
        {effects.effectComponent === "ghost-phase" && (
          <GhostEffects key={`fx-gh-${selectedCharacter.id}`} />
        )}
        <div className={styles.copy}>
          <p className={styles.rank} data-detail>{effects.eyebrowOverride || title}</p>
          <h1
            id="character-name"
            data-ghost-type={effects.phaseShift ? "" : undefined}
            className={`${styles.name} ${isSingleWord ? styles.singleWord : ""}`}
            aria-label={name}
          >
            {prefix && (
              <span>
                <b
                  data-title
                  data-text={effects.shadowDisplacement ? prefix : undefined}
                  className={
                    effects.prefixOptical
                      ? styles.prefixOptical
                      : effects.prefixDistressed
                        ? styles.prefixMetal
                        : ""
                  }
                >
                  {prefix}
                </b>
              </span>
            )}
            <span>
              <b
                data-title
                data-text={effects.shadowDisplacement || effects.phaseShift ? emphasis : undefined}
                className={styles.metal}
              >
                {emphasis}
              </b>
            </span>
          </h1>
          <p data-detail className={styles.alias}>{effects.displayAlias || realName}</p>
          <p data-detail className={styles.description}>{description}</p>
        </div>
        <div className={styles.credits}>
          <div
            data-detail
            tabIndex={isDeadpool ? 0 : undefined}
            onMouseEnter={isDeadpool ? () => setDeadpoolNote("Handsome guy. Never heard of him.") : undefined}
            onMouseLeave={isDeadpool ? () => setDeadpoolNote(null) : undefined}
            onFocus={isDeadpool ? () => setDeadpoolNote("Handsome guy. Never heard of him.") : undefined}
            onBlur={isDeadpool ? () => setDeadpoolNote(null) : undefined}
          >
            <h2>Portrayed by</h2>
            <p>{actor}</p>
          </div>
          <div data-detail><h2>Powers and abilities</h2>
            <ul>{abilities.map((ability) => <li key={ability}>{ability}</li>)}</ul>
          </div>
        </div>
      </section>

      <CharacterSelector
        characters={characters}
        selectedId={selectedCharacter.id}
        onSelect={handleCharacterSelect}
        accentColor={theme.primary}
        secondaryColor={theme.secondary}
        mysteryNextId={
          selectedId === "wolverine" && !introSeen
            ? "deadpool"
            : selectedId === "the-thing" && !cyclopsIntroSeen
              ? "cyclops"
              : null
        }
        mysteryNextVariant={selectedId === "the-thing" && !cyclopsIntroSeen ? "xmen" : "deadpool"}
        onPrevHoverChange={
          isDeadpool
            ? (active) => setDeadpoolNote(active ? "Miss the angry Canadian already?" : null)
            : undefined
        }
        onNextHoverChange={
          isDeadpool
            ? (active) =>
                setDeadpoolNote(
                  active
                    ? "Oh, look. The next button. Go ahead. Ruin our relationship. I dare you."
                    : null
                )
            : undefined
        }
        onCounterHoverChange={
          isDeadpool
            ? (active) => setDeadpoolNote(active ? "I should've been number one." : null)
            : undefined
        }
        onRosterOpenChange={
          isDeadpool
            ? (open) => setDeadpoolNote(open ? "Why do you need anyone else?" : null)
            : undefined
        }
      />

      {hijackActive && (
        <DeadpoolFourthWallTransition
          precedingCount={deadpoolIndex >= 0 ? deadpoolIndex : characters.length - 1}
          onComplete={handleHijackComplete}
          onSkip={handleHijackSkip}
          onPrepareAssets={prepareDeadpoolAssets}
        />
      )}

      {breakupActive && (
        <DeadpoolBreakupTransition
          onStay={handleBreakupStay}
          onProceed={handleBreakupProceed}
          onSkip={handleBreakupSkip}
          onPrepareAssets={prepareMisterFantasticAssets}
        />
      )}

      {cyclopsIntroActive && (
        <CyclopsXMenEntrance
          onComplete={() => {
            setCyclopsIntroActive(false);
            setCyclopsIntroSeen(true);
            setSelectedId("cyclops");
          }}
          onSkip={() => {
            setCyclopsIntroActive(false);
            setCyclopsIntroSeen(true);
            setSelectedId("cyclops");
          }}
        />
      )}

      {activeFactionTransition && (
        <FactionTransition
          config={activeFactionTransition}
          isPreview={isFactionPreview}
          onComplete={() => {
            const dest = pendingFactionDestRef.current;
            pendingFactionDestRef.current = null;
            completeFactionTransition();
            if (dest) setSelectedId(dest);
          }}
          onSkip={() => {
            const dest = pendingFactionDestRef.current;
            pendingFactionDestRef.current = null;
            if (isFactionPreview) {
              cancelFactionTransition();
            } else {
              completeFactionTransition();
              if (dest) setSelectedId(dest);
            }
          }}
        />
      )}
    </div>
  );
}
