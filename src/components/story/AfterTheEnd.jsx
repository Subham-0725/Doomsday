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

export default function AfterTheEnd() {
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
  const headingRef = useRef(null);
  const questionRef = useRef(null);
  const narrative1Ref = useRef(null);
  const narrative2Ref = useRef(null);
  const narrative3Line1Ref = useRef(null);
  const narrative3Line2Ref = useRef(null);
  const narrative3DividerRef = useRef(null);
  const narrative3GroupRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video1 = video1Ref.current;
    const video2 = video2Ref.current;
    const video3 = video3Ref.current;
    if (!section || !video1 || !video2 || !video3) return;

    // Ensure none of the videos play or loop independently
    video1.pause();
    video2.pause();
    video3.pause();

    const scrubber1 = createVideoScrubber(video1, 8.02);
    const scrubber2 = createVideoScrubber(video2, 9.1);
    const scrubber3 = createVideoScrubber(video3, 9.57);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const video1Proxy = { progress: 0 };
    const video2Proxy = { progress: 0 };
    const video3Proxy = { progress: 0 };

    const SCENE2_SWITCH = 0.338;
    const SCENE3_SWITCH = 0.648;

    let currentTriggerProgress = 0;
    let isTriggerActive = false;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set([scene1LayerRef.current, scene2LayerRef.current], {
          opacity: 0,
        });
        gsap.set(scene3LayerRef.current, { opacity: 1 });
        gsap.set(
          [
            headingGroupRef.current,
            narrative1Ref.current,
            narrative2Ref.current,
          ],
          { opacity: 0 }
        );
        gsap.set(
          [
            narrative3Line1Ref.current,
            narrative3Line2Ref.current,
            narrative3DividerRef.current,
          ],
          { opacity: 1, y: 0, scaleX: 1 }
        );
        gsap.set(veilRef.current, { opacity: 0 });
        scrubber3.seekProgress(0.9, true);
        return;
      }

      // Initial states
      gsap.set(scene1LayerRef.current, { opacity: 1 });
      gsap.set([scene2LayerRef.current, scene3LayerRef.current], {
        opacity: 0,
      });
      gsap.set(veilRef.current, { opacity: 0.58 });
      gsap.set(headingGroupRef.current, { opacity: 1, y: 0 });
      gsap.set(labelRef.current, { opacity: 0, y: 8 });
      gsap.set(headingRef.current, {
        opacity: 0,
        y: 14,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set(questionRef.current, { opacity: 0, y: 10 });
      gsap.set(
        [
          narrative1Ref.current,
          narrative2Ref.current,
          narrative3Line1Ref.current,
          narrative3Line2Ref.current,
        ],
        { opacity: 0, y: 12 }
      );
      gsap.set(narrative3DividerRef.current, { opacity: 0, scaleX: 0 });
      gsap.set(narrative3GroupRef.current, { opacity: 1, y: 0 });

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

      // Single coordinated master timeline for Scenes 01, 02, and 03
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          id: "chapter-01",
          refreshPriority: 20,
          trigger: section,
          start: "top top",
          end: "+=620%",
          pin: true,
          scrub: 0.18,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            isTriggerActive = self.isActive;
            currentTriggerProgress = self.progress;
            syncActiveScrubber(self.isActive, self.progress);
            if (!self.isActive) return;

            if (video2.preload !== "auto") {
              video2.preload = "auto";
            }

            if (self.progress < SCENE2_SWITCH) {
              scrubber1.seekProgress(video1Proxy.progress, true);
            } else if (self.progress < SCENE3_SWITCH) {
              scrubber2.seekProgress(video2Proxy.progress, true);
            } else {
              scrubber3.seekProgress(video3Proxy.progress, true);
            }
          },
          onUpdate: (self) => {
            isTriggerActive = self.isActive;
            currentTriggerProgress = self.progress;
            syncActiveScrubber(self.isActive, self.progress);
            // Prepare Scene 03 video shortly before its transition
            if (self.isActive && self.progress >= 0.42 && video3.preload !== "auto") {
              video3.preload = "auto";
            }
          },
        },
      });

      // Explicit timeline phase labels for non-overlapping choreography
      tl.addLabel("battlefieldStart", 0)
        .addLabel("introIn", 0.04)
        .addLabel("introHold", 0.1)
        .addLabel("introOut", 0.16)
        .addLabel("narrative1In", 0.195)
        .addLabel("transition1", 0.315)
        .addLabel("scene2In", SCENE2_SWITCH)
        .addLabel("narrative2In", 0.39)
        .addLabel("transition2", 0.625)
        .addLabel("scene3In", SCENE3_SWITCH)
        .addLabel("narrative3Line1In", 0.685)
        .addLabel("narrative3Line2In", 0.84)
        .addLabel("finalHold", 0.94);

      /* ------------------------------------------------------------------
         0–32%: Scene 01 — The Defeat of Thanos
         ------------------------------------------------------------------ */
      tl.to(
        video1Proxy,
        {
          progress: 1,
          duration: 0.325,
          ease: "none",
          onUpdate: () => scrubber1.seekProgress(video1Proxy.progress),
        },
        "battlefieldStart"
      );

        tl.to(
          veilRef.current,
          { opacity: 0, duration: 0.035, ease: "power1.out" },
          "battlefieldStart"
        );

        tl.to(labelRef.current, { opacity: 1, y: 0, duration: 0.035 }, "introIn");
        tl.to(
          headingRef.current,
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.035,
            ease: "power3.out",
          },
          0.06
        );
        tl.to(questionRef.current, { opacity: 1, y: 0, duration: 0.03 }, 0.075);

        // Exit chapter intro completely (0.16–0.19) before narrative1In (0.195)
        tl.to(
          headingGroupRef.current,
          { opacity: 0, y: -10, duration: 0.03, ease: "power2.in" },
          "introOut"
        );

        tl.to(
          narrative1Ref.current,
          { opacity: 1, y: 0, duration: 0.04, ease: "power2.out" },
          "narrative1In"
        );

        /* ------------------------------------------------------------------
           32–35%: Transition 1 (Battlefield -> Funeral)
           ------------------------------------------------------------------ */
        tl.to(
          narrative1Ref.current,
          { opacity: 0, y: -8, duration: 0.017, ease: "power2.in" },
          "transition1"
        );
        tl.to(
          veilRef.current,
          { opacity: 0.84, duration: 0.016, ease: "power1.in" },
          0.322
        );

        tl.set(scene1LayerRef.current, { opacity: 0 }, "scene2In");
        tl.set(scene2LayerRef.current, { opacity: 1 }, "scene2In");

        tl.to(
          veilRef.current,
          { opacity: 0, duration: 0.02, ease: "power1.out" },
          "scene2In"
        );

        /* ------------------------------------------------------------------
           35–63%: Scene 02 — The Cost of Victory
           ------------------------------------------------------------------ */
        tl.to(
          video2Proxy,
          {
            progress: 1,
            duration: 0.297,
            ease: "none",
            onUpdate: () => scrubber2.seekProgress(video2Proxy.progress),
          },
          "scene2In"
        );

        tl.to(
          narrative2Ref.current,
          { opacity: 1, y: 0, duration: 0.05, ease: "power2.out" },
          "narrative2In"
        );

        /* ------------------------------------------------------------------
           63–66%: Transition 2 (Funeral -> Branching Multiverse)
           ------------------------------------------------------------------ */
        tl.to(
          narrative2Ref.current,
          { opacity: 0, y: -8, duration: 0.017, ease: "power2.in" },
          "transition2"
        );
        tl.to(
          veilRef.current,
          { opacity: 0.84, duration: 0.016, ease: "power1.in" },
          0.632
        );

        tl.set(scene2LayerRef.current, { opacity: 0 }, "scene3In");
        tl.set(scene3LayerRef.current, { opacity: 1 }, "scene3In");

        tl.to(
          veilRef.current,
          { opacity: 0, duration: 0.02, ease: "power1.out" },
          "scene3In"
        );

        /* ------------------------------------------------------------------
           66–100%: Scene 03 — Beyond Their Universe
           ------------------------------------------------------------------ */
        tl.to(
          video3Proxy,
          {
            progress: 1,
            duration: 1 - SCENE3_SWITCH,
            ease: "none",
            onUpdate: () => scrubber3.seekProgress(video3Proxy.progress),
          },
          "scene3In"
        );

        // Discovery: reveal "But beyond their world," as timelines appear
        tl.to(
          narrative3Line1Ref.current,
          { opacity: 1, y: 0, duration: 0.06, ease: "power2.out" },
          "narrative3Line1In"
        );

        // Transformation: reveal "countless other realities existed." & divider
        tl.to(
          narrative3Line2Ref.current,
          { opacity: 1, y: 0, duration: 0.06, ease: "power2.out" },
          "narrative3Line2In"
        );
        tl.to(
          narrative3DividerRef.current,
          { opacity: 1, scaleX: 1, duration: 0.06, ease: "power2.out" },
          "narrative3Line2In"
        );

        // 95.5–100%: Brief outgoing transition through darkness into Chapter 02
        tl.to(
          narrative3GroupRef.current,
          { opacity: 0, y: -8, duration: 0.035, ease: "power2.in" },
          0.955
        );
        tl.to(
          veilRef.current,
          { opacity: 0.84, duration: 0.04, ease: "power1.in" },
          0.96
        );
    }, section);

    if (!prefersReducedMotion) {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }

    const syncVideoOnMetadata = (sceneIndex) => {
      if (prefersReducedMotion) {
        if (sceneIndex === 3) scrubber3.seekProgress(0.9, true);
        return;
      }
      if (!isTriggerActive) return;

      if (sceneIndex === 1 && currentTriggerProgress < SCENE2_SWITCH) {
        scrubber1.seekProgress(video1Proxy.progress, true);
      } else if (
        sceneIndex === 2 &&
        currentTriggerProgress >= SCENE2_SWITCH &&
        currentTriggerProgress < SCENE3_SWITCH
      ) {
        scrubber2.seekProgress(video2Proxy.progress, true);
      } else if (sceneIndex === 3 && currentTriggerProgress >= SCENE3_SWITCH) {
        scrubber3.seekProgress(video3Proxy.progress, true);
      }
    };

    const onMeta1 = () => syncVideoOnMetadata(1);
    const onMeta2 = () => syncVideoOnMetadata(2);
    const onMeta3 = () => syncVideoOnMetadata(3);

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
      aria-label="Chapter 01 — After the End"
      className="relative h-[100svh] w-full overflow-hidden bg-[#080C09]"
    >
      {/* Scene 01 Layer: Thanos Battlefield */}
      <div ref={scene1LayerRef} className="absolute inset-0">
        <video
          ref={video1Ref}
          src="/videos/story/thanos-defeat-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-[38%_28%] md:object-center"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-chapter-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Scene 02 Layer: Tony Stark Funeral & Arc Reactor */}
      <div ref={scene2LayerRef} className="absolute inset-0 opacity-0">
        <video
          ref={video2Ref}
          src="/videos/story/tony-sacrifice-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-center"
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-scene2-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Scene 03 Layer: Branching Multiverse & Yggdrasil */}
      <div ref={scene3LayerRef} className="absolute inset-0 opacity-0">
        <video
          ref={video3Ref}
          src="/videos/story/multiverse-reveal-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-center"
          muted
          playsInline
          preload="none"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-scene3-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Shared Lightweight Darkness Transition Veil */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[#080C09]"
      />

      {/* Scene 01 Chapter Introduction */}
      <div
        ref={headingGroupRef}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[16vh] text-center select-none sm:pb-[18vh]"
      >
        <span
          ref={labelRef}
          className="doom-chapter-label type-label tracking-[0.3em]"
        >
          CHAPTER 01
        </span>

        <h2
          ref={headingRef}
          className="doom-chapter-heading type-chapter-heading mt-3 pb-1 leading-[0.98] tracking-[0.04em] sm:mt-4"
        >
          AFTER THE END
        </h2>

        <p
          ref={questionRef}
          className="doom-chapter-question type-body mt-4 sm:mt-5"
        >
          How did it begin?
        </p>
      </div>

      {/* Scene 01 Two-Line Narrative */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[17vh] text-center select-none sm:pb-[19vh]">
        <div ref={narrative1Ref} className="flex flex-col items-center">
          <p className="doom-chapter-narrative type-narrative max-w-2xl leading-[1.25]">
            <span className="block text-[#F2EEE4]">The Avengers</span>
            <span className="block text-[#C6AC7C]">defeated Thanos...</span>
          </p>
          <span
            aria-hidden="true"
            className="mt-4 block h-px w-16 bg-gradient-to-r from-transparent via-[#C6AC7C]/60 to-transparent"
          />
        </div>
      </div>

      {/* Scene 02 Two-Line Narrative */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[15vh] text-center select-none sm:pb-[16vh]">
        <div ref={narrative2Ref} className="flex flex-col items-center">
          <p className="doom-chapter-narrative type-narrative max-w-2xl leading-[1.25]">
            <span className="block text-[#F2EEE4]">...and saved</span>
            <span className="block text-[#C6AC7C]">their universe.</span>
          </p>
          <span
            aria-hidden="true"
            className="mt-4 block h-px w-16 bg-gradient-to-r from-transparent via-[#C6AC7C]/60 to-transparent"
          />
        </div>
      </div>

      {/* Scene 03 Two-Line Narrative */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[13vh] text-center select-none sm:pb-[15vh]">
        <div ref={narrative3GroupRef} className="flex flex-col items-center">
          <p className="doom-chapter-narrative type-narrative max-w-2xl leading-[1.25]">
            <span ref={narrative3Line1Ref} className="block text-[#F2EEE4]">
              But beyond their world,
            </span>
            <span ref={narrative3Line2Ref} className="block text-[#C6AC7C]">
              countless other realities existed.
            </span>
          </p>
          <span
            ref={narrative3DividerRef}
            aria-hidden="true"
            className="mt-4 block h-px w-16 origin-center bg-gradient-to-r from-transparent via-[#C6AC7C]/60 to-transparent"
          />
        </div>
      </div>
    </section>
  );
}
