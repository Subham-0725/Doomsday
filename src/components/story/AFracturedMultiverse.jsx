"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable latest-target video scrubber that prevents queued/overlapping seeks
 * and suspends updates when a scene is inactive.
 */
function createVideoScrubber(video, fallbackDuration) {
  let active = false;
  let targetTime = 0;
  let hasPendingSeek = false;

  const getSafeMax = () => {
    const dur =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : fallbackDuration;
    return Math.max(dur - 0.03, 0);
  };

  const seekProgress = (progress, force = false) => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    if (!force && !active) return;

    const safeMax = getSafeMax();
    const clampedProgress = Math.min(Math.max(progress, 0), 1);
    const clampedTime = clampedProgress * safeMax;

    targetTime = clampedTime;

    if (video.seeking) {
      hasPendingSeek = true;
      return;
    }

    if (Math.abs(video.currentTime - clampedTime) > 0.016) {
      hasPendingSeek = false;
      video.currentTime = clampedTime;
    }
  };

  const handleSeeked = () => {
    if (
      hasPendingSeek &&
      Number.isFinite(video.duration) &&
      Math.abs(video.currentTime - targetTime) > 0.016
    ) {
      hasPendingSeek = false;
      video.currentTime = targetTime;
    }
  };

  video.addEventListener("seeked", handleSeeked);

  return {
    seekProgress,
    setActive: (nextActive) => {
      active = nextActive;
    },
    destroy: () => {
      video.removeEventListener("seeked", handleSeeked);
    },
  };
}

export default function AFracturedMultiverse() {
  const sectionRef = useRef(null);
  const scene1LayerRef = useRef(null);
  const scene2LayerRef = useRef(null);
  const scene3LayerRef = useRef(null);
  const video1Ref = useRef(null);
  const video2Ref = useRef(null);
  const video3Ref = useRef(null);
  const veilRef = useRef(null);
  const headingGroupRef = useRef(null);
  const labelRef = useRef(null);
  const headingLine1Ref = useRef(null);
  const headingLine2Ref = useRef(null);
  const questionRef = useRef(null);
  const narrative1GroupRef = useRef(null);
  const narrativeLine1Ref = useRef(null);
  const narrativeLine2Ref = useRef(null);
  const dividerRef = useRef(null);

  // Scene 02 — The Incursion
  const s2N1GroupRef = useRef(null);
  const s2N1Line1Ref = useRef(null);
  const s2N1Line2Ref = useRef(null);
  const s2N2GroupRef = useRef(null);
  const s2N2Line1Ref = useRef(null);
  const s2N2Line2Ref = useRef(null);
  const s2N3GroupRef = useRef(null);
  const s2N3Line1Ref = useRef(null);
  const s2N3Line2Ref = useRef(null);
  const s2N3DividerRef = useRef(null);

  // Scene 03 — Collision of Worlds
  const s3N1GroupRef = useRef(null);
  const s3N1Line1Ref = useRef(null);
  const s3N1Line2Ref = useRef(null);
  const s3N2GroupRef = useRef(null);
  const s3N2Line1Ref = useRef(null);
  const s3N2Line2Ref = useRef(null);
  const s3N3GroupRef = useRef(null);
  const s3N3Line1Ref = useRef(null);
  const s3N3DividerRef = useRef(null);
  const s3N3Line2Ref = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video1 = video1Ref.current;
    const video2 = video2Ref.current;
    const video3 = video3Ref.current;
    if (!section || !video1 || !video2 || !video3) return;

    video1.pause();
    video2.pause();
    video3.pause();

    const scrubber1 = createVideoScrubber(video1, 11.93);
    const scrubber2 = createVideoScrubber(video2, 7.07);
    const scrubber3 = createVideoScrubber(video3, 9.94);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const video1Proxy = { progress: 0 };
    const video2Proxy = { progress: 0 };
    const video3Proxy = { progress: 0 };

    // Total 760vh: Scene 01 (260vh) + Scene 02 (240vh) + Scene 03 (260vh)
    const SCENE2_SWITCH = 0.342;
    const SCENE3_SWITCH = 0.658;
    const S2_LEN = SCENE3_SWITCH - SCENE2_SWITCH;
    const S3_LEN = 1 - SCENE3_SWITCH;

    let isTriggerActive = false;
    let currentTriggerProgress = 0;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set([scene1LayerRef.current, scene2LayerRef.current], {
          opacity: 0,
        });
        gsap.set(scene3LayerRef.current, { opacity: 1 });
        gsap.set(
          [
            headingGroupRef.current,
            narrative1GroupRef.current,
            s2N1GroupRef.current,
            s2N2GroupRef.current,
            s2N3GroupRef.current,
            s3N1GroupRef.current,
            s3N2GroupRef.current,
          ],
          { opacity: 0 }
        );
        gsap.set(s3N3GroupRef.current, { opacity: 1, y: 0 });
        gsap.set(
          [
            s3N3Line1Ref.current,
            s3N3DividerRef.current,
            s3N3Line2Ref.current,
          ],
          { opacity: 1, y: 0, scaleX: 1 }
        );
        gsap.set(veilRef.current, { opacity: 0 });
        scrubber3.seekProgress(0.92, true);
        return;
      }

      // Initial states
      gsap.set(scene1LayerRef.current, { opacity: 1 });
      gsap.set([scene2LayerRef.current, scene3LayerRef.current], {
        opacity: 0,
      });
      gsap.set(veilRef.current, { opacity: 0.78 });
      gsap.set(headingGroupRef.current, { opacity: 1, y: 0 });
      gsap.set(labelRef.current, { opacity: 0, y: 8 });
      gsap.set([headingLine1Ref.current, headingLine2Ref.current], {
        opacity: 0,
        y: 14,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set(questionRef.current, { opacity: 0, y: 10 });
      gsap.set(narrative1GroupRef.current, { opacity: 1, y: 0 });
      gsap.set([narrativeLine1Ref.current, narrativeLine2Ref.current], {
        opacity: 0,
        y: 12,
      });
      gsap.set(dividerRef.current, { opacity: 0, scaleX: 0 });

      // Scene 02 initial states
      gsap.set(
        [s2N1GroupRef.current, s2N2GroupRef.current, s2N3GroupRef.current],
        { opacity: 1, y: 0 }
      );
      gsap.set(s2N1Line1Ref.current, { opacity: 0, y: 16 });
      gsap.set(s2N1Line2Ref.current, {
        opacity: 0,
        y: 12,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set([s2N2Line1Ref.current, s2N2Line2Ref.current], {
        opacity: 0,
        y: 16,
      });
      gsap.set([s2N3Line1Ref.current, s2N3Line2Ref.current], {
        opacity: 0,
        y: 16,
      });
      gsap.set(s2N3DividerRef.current, { opacity: 0, scaleX: 0 });

      // Scene 03 initial states
      gsap.set(
        [s3N1GroupRef.current, s3N2GroupRef.current, s3N3GroupRef.current],
        { opacity: 1, y: 0 }
      );
      gsap.set(s3N1Line1Ref.current, { opacity: 0, y: 14 });
      gsap.set(s3N1Line2Ref.current, {
        opacity: 0,
        y: 12,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set([s3N2Line1Ref.current, s3N2Line2Ref.current], {
        opacity: 0,
        y: 14,
      });
      gsap.set([s3N3Line1Ref.current, s3N3Line2Ref.current], {
        opacity: 0,
        y: 14,
      });
      gsap.set(s3N3DividerRef.current, { opacity: 0, scaleX: 0 });

      const syncActiveScrubber = (isActive, progress) => {
        if (!isActive) {
          scrubber1.setActive(false);
          scrubber2.setActive(false);
          scrubber3.setActive(false);
          return;
        }
        if (progress < SCENE2_SWITCH) {
          scrubber1.setActive(true);
          scrubber2.setActive(false);
          scrubber3.setActive(false);
        } else if (progress < SCENE3_SWITCH) {
          scrubber1.setActive(false);
          scrubber2.setActive(true);
          scrubber3.setActive(false);
        } else {
          scrubber1.setActive(false);
          scrubber2.setActive(false);
          scrubber3.setActive(true);
        }
      };

      // Single coordinated master timeline for all three scenes of Chapter 02
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          id: "chapter-02",
          refreshPriority: 10,
          trigger: section,
          start: "top top",
          end: "+=760%",
          pin: true,
          scrub: 0.18,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            isTriggerActive = self.isActive;
            currentTriggerProgress = self.progress;
            syncActiveScrubber(self.isActive, self.progress);
            if (!self.isActive) return;

            if (video1.preload !== "auto") {
              video1.preload = "auto";
            }
            if (self.progress < SCENE2_SWITCH) {
              scrubber1.seekProgress(video1Proxy.progress, true);
            } else if (self.progress < SCENE3_SWITCH) {
              if (video2.preload !== "auto") video2.preload = "auto";
              scrubber2.seekProgress(video2Proxy.progress, true);
            } else {
              if (video3.preload !== "auto") video3.preload = "auto";
              scrubber3.seekProgress(video3Proxy.progress, true);
            }
          },
          onUpdate: (self) => {
            isTriggerActive = self.isActive;
            currentTriggerProgress = self.progress;
            syncActiveScrubber(self.isActive, self.progress);
            if (!self.isActive) return;

            if (self.progress >= 0.18 && video2.preload !== "auto") {
              video2.preload = "auto";
            }
            if (self.progress >= 0.48 && video3.preload !== "auto") {
              video3.preload = "auto";
            }
          },
        },
      });

      // Explicit timeline phase labels
      tl.addLabel("openingImpact", 0)
        .addLabel("introIn", 0.051)
        .addLabel("introHold", 0.112)
        .addLabel("introOut", 0.15)
        .addLabel("narrativeLine1In", 0.178)
        .addLabel("narrativeLine2In", 0.247)
        .addLabel("scene1Complete", 0.32)
        .addLabel("sceneTransition", 0.326)
        .addLabel("scene2Establish", SCENE2_SWITCH)
        .addLabel("s2Narrative1In", 0.374)
        .addLabel("s2Narrative1Out", 0.437)
        .addLabel("s2Narrative2In", 0.456)
        .addLabel("s2Narrative2Out", 0.525)
        .addLabel("s2Narrative3In", 0.549)
        .addLabel("scene2Complete", 0.62)
        .addLabel("scene2Transition", 0.638)
        .addLabel("scene3Establish", SCENE3_SWITCH)
        .addLabel("s3Narrative1In", 0.72)
        .addLabel("s3Narrative1Out", 0.788)
        .addLabel("s3Narrative2In", 0.808)
        .addLabel("s3Narrative2Out", 0.877)
        .addLabel("s3Narrative3In", 0.899)
        .addLabel("scene3FinalHold", 0.958);

      /* ------------------------------------------------------------------
         Scene 01 — Fractured Timelines (0–34.2%, 260vh)
         ------------------------------------------------------------------ */
      tl.to(
        video1Proxy,
        {
          progress: 1,
          duration: SCENE2_SWITCH,
          ease: "none",
          onUpdate: () => scrubber1.seekProgress(video1Proxy.progress),
        },
        "openingImpact"
      );

      tl.to(
        veilRef.current,
        { opacity: 0, duration: 0.02, ease: "power1.out" },
        "openingImpact"
      );

      tl.to(labelRef.current, { opacity: 1, y: 0, duration: 0.02 }, "introIn");
      tl.to(
        headingLine1Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.024,
          ease: "power3.out",
        },
        0.065
      );
      tl.to(
        headingLine2Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.024,
          ease: "power3.out",
        },
        0.078
      );
      tl.to(questionRef.current, { opacity: 1, y: 0, duration: 0.02 }, 0.092);

      tl.to(
        headingGroupRef.current,
        { opacity: 0, y: -10, duration: 0.024, ease: "power2.in" },
        "introOut"
      );

      tl.to(
        narrativeLine1Ref.current,
        { opacity: 1, y: 0, duration: 0.028, ease: "power2.out" },
        "narrativeLine1In"
      );
      tl.to(
        narrativeLine2Ref.current,
        { opacity: 1, y: 0, duration: 0.028, ease: "power2.out" },
        "narrativeLine2In"
      );
      tl.to(
        dividerRef.current,
        { opacity: 1, scaleX: 1, duration: 0.028, ease: "power2.out" },
        "narrativeLine2In"
      );

      /* ------------------------------------------------------------------
         Transition 1 — Scene 01 -> Scene 02 (32.6–35.6%)
         ------------------------------------------------------------------ */
      tl.to(
        narrative1GroupRef.current,
        { opacity: 0, y: -8, duration: 0.011, ease: "power2.in" },
        "sceneTransition"
      );
      tl.to(
        veilRef.current,
        { opacity: 0.84, duration: 0.01, ease: "power1.in" },
        0.332
      );

      tl.set(scene1LayerRef.current, { opacity: 0 }, "scene2Establish");
      tl.set(scene2LayerRef.current, { opacity: 1 }, "scene2Establish");

      tl.to(
        veilRef.current,
        { opacity: 0, duration: 0.014, ease: "power1.out" },
        "scene2Establish"
      );

      /* ------------------------------------------------------------------
         Scene 02 — The Incursion (34.2–65.8%, 240vh)
         ------------------------------------------------------------------ */
      tl.to(
        video2Proxy,
        {
          progress: 1,
          duration: S2_LEN,
          ease: "none",
          onUpdate: () => scrubber2.seekProgress(video2Proxy.progress),
        },
        "scene2Establish"
      );

      tl.to(
        s2N1Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.02, ease: "power2.out" },
        "s2Narrative1In"
      );
      tl.to(
        s2N1Line2Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.021,
          ease: "power3.out",
        },
        0.387
      );
      tl.to(
        s2N1GroupRef.current,
        { opacity: 0, y: -10, duration: 0.016, ease: "power2.in" },
        "s2Narrative1Out"
      );

      tl.to(
        s2N2Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.02, ease: "power2.out" },
        "s2Narrative2In"
      );
      tl.to(
        s2N2Line2Ref.current,
        { opacity: 1, y: 0, duration: 0.022, ease: "power2.out" },
        0.471
      );
      tl.to(
        s2N2GroupRef.current,
        { opacity: 0, y: -10, duration: 0.02, ease: "power2.in" },
        "s2Narrative2Out"
      );

      tl.to(
        s2N3Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.024, ease: "power2.out" },
        "s2Narrative3In"
      );
      tl.to(
        s2N3Line2Ref.current,
        { opacity: 1, y: 0, duration: 0.025, ease: "power2.out" },
        0.568
      );
      tl.to(
        s2N3DividerRef.current,
        { opacity: 1, scaleX: 1, duration: 0.025, ease: "power2.out" },
        0.568
      );

      /* ------------------------------------------------------------------
         Transition 2 — Scene 02 -> Scene 03 (63.8–67.8%)
         ------------------------------------------------------------------ */
      tl.to(
        s2N3GroupRef.current,
        { opacity: 0, y: -8, duration: 0.014, ease: "power2.in" },
        "scene2Transition"
      );
      tl.to(
        veilRef.current,
        { opacity: 0.84, duration: 0.012, ease: "power1.in" },
        0.646
      );

      tl.set(scene2LayerRef.current, { opacity: 0 }, "scene3Establish");
      tl.set(scene3LayerRef.current, { opacity: 1 }, "scene3Establish");

      tl.to(
        veilRef.current,
        { opacity: 0, duration: 0.02, ease: "power1.out" },
        "scene3Establish"
      );

      /* ------------------------------------------------------------------
         Scene 03 — Collision of Worlds (65.8–100%, 260vh)
         ------------------------------------------------------------------ */
      tl.to(
        video3Proxy,
        {
          progress: 1,
          duration: S3_LEN,
          ease: "none",
          onUpdate: () => scrubber3.seekProgress(video3Proxy.progress),
        },
        "scene3Establish"
      );

      // Narrative 01 — The Inevitable Collision
      tl.to(
        s3N1Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.022, ease: "power2.out" },
        "s3Narrative1In"
      );
      tl.to(
        s3N1Line2Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.024,
          ease: "power3.out",
        },
        0.737
      );
      tl.to(
        s3N1GroupRef.current,
        { opacity: 0, y: -10, duration: 0.017, ease: "power2.in" },
        "s3Narrative1Out"
      );

      // Narrative 02 — The Destruction
      tl.to(
        s3N2Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.02, ease: "power2.out" },
        "s3Narrative2In"
      );
      tl.to(
        s3N2Line2Ref.current,
        { opacity: 1, y: 0, duration: 0.024, ease: "power2.out" },
        0.825
      );
      tl.to(
        s3N2GroupRef.current,
        { opacity: 0, y: -10, duration: 0.019, ease: "power2.in" },
        "s3Narrative2Out"
      );

      // Narrative 03 — The Aftermath & Closing Chapter Question
      tl.to(
        s3N3Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.026, ease: "power2.out" },
        "s3Narrative3In"
      );
      tl.to(
        s3N3DividerRef.current,
        { opacity: 1, scaleX: 1, duration: 0.026, ease: "power2.out" },
        0.928
      );
      tl.to(
        s3N3Line2Ref.current,
        { opacity: 1, y: 0, duration: 0.03, ease: "power2.out" },
        0.928
      );

      // 96.5–100%: Brief darkness handoff into Chapter 03 (after holding question)
      tl.to(
        s3N3GroupRef.current,
        { opacity: 0, y: -8, duration: 0.025, ease: "power2.in" },
        0.965
      );
      tl.to(
        veilRef.current,
        { opacity: 0.84, duration: 0.03, ease: "power1.in" },
        0.97
      );
    }, section);

    if (!prefersReducedMotion) {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }

    const onMeta1 = () => {
      if (
        !prefersReducedMotion &&
        isTriggerActive &&
        currentTriggerProgress < SCENE2_SWITCH
      ) {
        scrubber1.seekProgress(video1Proxy.progress, true);
      }
    };

    const onMeta2 = () => {
      if (
        !prefersReducedMotion &&
        isTriggerActive &&
        currentTriggerProgress >= SCENE2_SWITCH &&
        currentTriggerProgress < SCENE3_SWITCH
      ) {
        scrubber2.seekProgress(video2Proxy.progress, true);
      }
    };

    const onMeta3 = () => {
      if (prefersReducedMotion) {
        scrubber3.seekProgress(0.92, true);
      } else if (isTriggerActive && currentTriggerProgress >= SCENE3_SWITCH) {
        scrubber3.seekProgress(video3Proxy.progress, true);
      }
    };

    if (video1.readyState >= 1) onMeta1();
    else video1.addEventListener("loadedmetadata", onMeta1, { once: true });

    if (video2.readyState >= 1) onMeta2();
    else video2.addEventListener("loadedmetadata", onMeta2, { once: true });

    if (video3.readyState >= 1) onMeta3();
    else video3.addEventListener("loadedmetadata", onMeta3, { once: true });

    return () => {
      video1.removeEventListener("loadedmetadata", onMeta1);
      video2.removeEventListener("loadedmetadata", onMeta2);
      video3.removeEventListener("loadedmetadata", onMeta3);
      scrubber1.destroy();
      scrubber2.destroy();
      scrubber3.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Chapter 02 — A Fractured Multiverse"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#080B0A]"
    >
      {/* Scene 01 Layer: Fractured Timelines */}
      <div ref={scene1LayerRef} className="absolute inset-0">
        <video
          ref={video1Ref}
          src="/videos/story/fractured-timelines-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-center"
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-ch2-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Scene 02 Layer: The Incursion */}
      <div ref={scene2LayerRef} className="absolute inset-0 opacity-0">
        <video
          ref={video2Ref}
          src="/videos/story/incursion-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-center"
          muted
          playsInline
          preload="none"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-ch2-s2-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Scene 03 Layer: Collision of Worlds */}
      <div ref={scene3LayerRef} className="absolute inset-0 opacity-0">
        <video
          ref={video3Ref}
          src="/videos/story/collision-of-worlds-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-center"
          muted
          playsInline
          preload="none"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-ch2-s3-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Shared Darkness Transition Veil */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[#080B0A]"
      />

      {/* Chapter 02 Introduction */}
      <div
        ref={headingGroupRef}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[14vh] text-center select-none sm:pb-[16vh]"
      >
        <span
          ref={labelRef}
          className="doom-chapter-label type-label tracking-[0.3em]"
        >
          CHAPTER 02
        </span>

        <h2 className="type-chapter-heading mt-3 flex flex-col items-center leading-[0.94] tracking-[0.04em] sm:mt-4">
          <span
            ref={headingLine1Ref}
            className="doom-ch2-heading-top block pb-0.5"
          >
            A FRACTURED
          </span>
          <span
            ref={headingLine2Ref}
            className="doom-ch2-heading-bottom block pb-1"
          >
            MULTIVERSE
          </span>
        </h2>

        <p
          ref={questionRef}
          className="doom-chapter-question type-body mt-4 sm:mt-5"
        >
          What went wrong?
        </p>
      </div>

      {/* Scene 01 Two-Stage Narrative */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[12vh] text-center select-none sm:pb-[14vh]">
        <div ref={narrative1GroupRef} className="flex flex-col items-center">
          <p className="type-narrative max-w-3xl leading-[1.24]">
            <span
              ref={narrativeLine1Ref}
              className="doom-ch2-narrative-lead block"
            >
              The boundaries between universes
            </span>
            <span
              ref={narrativeLine2Ref}
              className="doom-ch2-narrative-emphasis mt-1 block"
            >
              begin to collapse...
            </span>
          </p>
          <span
            ref={dividerRef}
            aria-hidden="true"
            className="mt-4 block h-px w-16 origin-center bg-gradient-to-r from-transparent via-[#C6AC7C]/60 to-transparent"
          />
        </div>
      </div>

      {/* Scene 02 — Narrative 01: The Consequences */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[12vh] text-center select-none sm:pb-[14vh] md:items-end md:pr-[8vw] md:text-right">
        <div
          ref={s2N1GroupRef}
          className="flex flex-col items-center md:items-end"
        >
          <p className="type-narrative max-w-3xl leading-[1.2]">
            <span ref={s2N1Line1Ref} className="doom-ch2-s2-lead block">
              Entire realities
            </span>
            <span
              ref={s2N1Line2Ref}
              className="doom-ch2-s2-emphasis mt-1 block pb-1"
            >
              face destruction.
            </span>
          </p>
        </div>
      </div>

      {/* Scene 02 — Narrative 02: The Devastation */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[10vh] text-center select-none sm:pb-[12vh]">
        <div ref={s2N2GroupRef} className="flex flex-col items-center">
          <p className="type-narrative max-w-3xl leading-[1.2]">
            <span ref={s2N2Line1Ref} className="doom-ch2-s2-lead block">
              Cities crumble.
            </span>
            <span
              ref={s2N2Line2Ref}
              className="doom-ch2-s2-emphasis mt-1 block"
            >
              Worlds fade into ruin.
            </span>
          </p>
        </div>
      </div>

      {/* Scene 02 — Narrative 03: The Inevitable */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[12vh] text-center select-none sm:pb-[14vh]">
        <div ref={s2N3GroupRef} className="flex flex-col items-center">
          <p className="type-narrative max-w-4xl leading-[1.2]">
            <span ref={s2N3Line1Ref} className="doom-ch2-s2-lead block">
              And the very fabric of existence
            </span>
            <span
              ref={s2N3Line2Ref}
              className="doom-ch2-s2-emphasis mt-1 block"
            >
              begins to unravel.
            </span>
          </p>
          <span
            ref={s2N3DividerRef}
            aria-hidden="true"
            className="mt-4 block h-px w-16 origin-center bg-gradient-to-r from-transparent via-[#C6AC7C]/60 to-transparent"
          />
        </div>
      </div>

      {/* Scene 03 — Narrative 01: The Inevitable Collision */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[11vh] text-center select-none sm:pb-[13vh]">
        <div ref={s3N1GroupRef} className="flex flex-col items-center">
          <p className="type-narrative max-w-3xl leading-[1.2]">
            <span ref={s3N1Line1Ref} className="doom-ch2-s2-lead block">
              Once separated by infinity,
            </span>
            <span
              ref={s3N1Line2Ref}
              className="doom-ch2-s3-emphasis mt-1 block pb-1"
            >
              worlds now collide.
            </span>
          </p>
        </div>
      </div>

      {/* Scene 03 — Narrative 02: The Destruction */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[11vh] text-center select-none sm:pb-[13vh]">
        <div ref={s3N2GroupRef} className="flex flex-col items-center">
          <p className="type-narrative max-w-3xl leading-[1.2]">
            <span ref={s3N2Line1Ref} className="doom-ch2-s2-lead block">
              In a single moment,
            </span>
            <span
              ref={s3N2Line2Ref}
              className="doom-ch2-s3-emphasis mt-1 block"
            >
              entire worlds are lost.
            </span>
          </p>
        </div>
      </div>

      {/* Scene 03 — Narrative 03: The Aftermath (Closing Question) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[11vh] text-center select-none sm:pb-[13vh]">
        <div ref={s3N3GroupRef} className="flex flex-col items-center">
          <p
            ref={s3N3Line1Ref}
            className="type-narrative doom-ch2-s2-lead max-w-3xl leading-[1.24]"
          >
            <span className="block">As chaos consumes</span>
            <span className="block">the multiverse,</span>
          </p>
          <span
            ref={s3N3DividerRef}
            aria-hidden="true"
            className="my-4 block h-px w-20 origin-center bg-gradient-to-r from-transparent via-[#C6AC7C]/70 to-transparent"
          />
          <p
            ref={s3N3Line2Ref}
            className="type-narrative doom-ch2-s3-question max-w-3xl leading-[1.15]"
          >
            who will restore order?
          </p>
        </div>
      </div>
    </section>
  );
}
