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

export default function TheRiseOfDoom() {
  const sectionRef = useRef(null);
  const scene1LayerRef = useRef(null);
  const video1Ref = useRef(null);
  const veilRef = useRef(null);

  // Chapter 03 Introduction
  const headingGroupRef = useRef(null);
  const labelRef = useRef(null);
  const headingLine1Ref = useRef(null);
  const headingLine2Ref = useRef(null);
  const questionRef = useRef(null);

  // Narrative 01 — The Identity
  const n1GroupRef = useRef(null);
  const n1Line1Ref = useRef(null);
  const n1DividerRef = useRef(null);
  const n1Line2Ref = useRef(null);

  // Narrative 02 — The Ambition
  const n2GroupRef = useRef(null);
  const n2Line1Ref = useRef(null);
  const n2Line2Ref = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video1 = video1Ref.current;
    if (!section || !video1) return;

    video1.pause();

    const scrubber1 = createVideoScrubber(video1, 8.93);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const video1Proxy = { progress: 0 };
    let isTriggerActive = false;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(scene1LayerRef.current, { opacity: 1 });
        gsap.set([headingGroupRef.current, n1GroupRef.current], {
          opacity: 0,
        });
        gsap.set(n2GroupRef.current, { opacity: 1, y: 0 });
        gsap.set([n2Line1Ref.current, n2Line2Ref.current], {
          opacity: 1,
          y: 0,
        });
        gsap.set(veilRef.current, { opacity: 0 });
        scrubber1.seekProgress(0.92, true);
        return;
      }

      // Initial states
      gsap.set(scene1LayerRef.current, { opacity: 1 });
      gsap.set(veilRef.current, { opacity: 0.78 });
      gsap.set(headingGroupRef.current, { opacity: 1, y: 0 });
      gsap.set(labelRef.current, { opacity: 0, y: 8 });
      gsap.set([headingLine1Ref.current, headingLine2Ref.current], {
        opacity: 0,
        y: 14,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set(questionRef.current, { opacity: 0, y: 10 });

      gsap.set([n1GroupRef.current, n2GroupRef.current], {
        opacity: 1,
        y: 0,
      });
      gsap.set(n1Line1Ref.current, { opacity: 0, y: 14 });
      gsap.set(n1DividerRef.current, { opacity: 0, scaleX: 0 });
      gsap.set(n1Line2Ref.current, {
        opacity: 0,
        y: 12,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set([n2Line1Ref.current, n2Line2Ref.current], {
        opacity: 0,
        y: 14,
      });

      // Coordinated master timeline for Chapter 03 (extensible for Scenes 02–03)
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          id: "chapter-03",
          refreshPriority: 5,
          trigger: section,
          start: "top top",
          end: "+=260%",
          pin: true,
          scrub: 0.18,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            isTriggerActive = self.isActive;
            scrubber1.setActive(self.isActive);
            if (!self.isActive) return;

            if (video1.preload !== "auto") {
              video1.preload = "auto";
            }
            scrubber1.seekProgress(video1Proxy.progress, true);
          },
          onUpdate: (self) => {
            isTriggerActive = self.isActive;
            scrubber1.setActive(self.isActive);
          },
        },
      });

      // Explicit timeline phase labels
      tl.addLabel("openingTransition", 0)
        .addLabel("silhouetteHold", 0.08)
        .addLabel("introIn", 0.16)
        .addLabel("introHold", 0.28)
        .addLabel("introOut", 0.38)
        .addLabel("identityIn", 0.44)
        .addLabel("identityOut", 0.62)
        .addLabel("powerBeat", 0.68)
        .addLabel("ambitionIn", 0.75)
        .addLabel("finalHold", 0.92);

      /* ------------------------------------------------------------------
         Scene 01 — The Man Behind the Mask (0–100%, 260vh)
         ------------------------------------------------------------------ */
      tl.to(
        video1Proxy,
        {
          progress: 1,
          duration: 1,
          ease: "none",
          onUpdate: () => scrubber1.seekProgress(video1Proxy.progress),
        },
        "openingTransition"
      );

      // 0–8%: Clear transition veil to reveal Doom's hooded silhouette
      tl.to(
        veilRef.current,
        { opacity: 0, duration: 0.06, ease: "power1.out" },
        "openingTransition"
      );

      // 16–28%: Staggered Chapter 03 introduction reveal
      tl.to(labelRef.current, { opacity: 1, y: 0, duration: 0.04 }, "introIn");
      tl.to(
        headingLine1Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.05,
          ease: "power3.out",
        },
        0.19
      );
      tl.to(
        headingLine2Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.06,
          ease: "power3.out",
        },
        0.22
      );
      tl.to(questionRef.current, { opacity: 1, y: 0, duration: 0.04 }, 0.25);

      // 38–43.5%: Exit chapter intro completely before identityIn (0.44)
      tl.to(
        headingGroupRef.current,
        { opacity: 0, y: -10, duration: 0.055, ease: "power2.in" },
        "introOut"
      );

      // 44–62%: Narrative 01 — "From the shadows emerges / Victor von Doom."
      tl.to(
        n1Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.055, ease: "power2.out" },
        "identityIn"
      );
      tl.to(
        n1DividerRef.current,
        { opacity: 1, scaleX: 1, duration: 0.045, ease: "power2.out" },
        0.5
      );
      tl.to(
        n1Line2Ref.current,
        {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.065,
          ease: "power3.out",
        },
        0.515
      );

      // 62–67.5%: Exit identity narrative before electrical energy beat (0.68)
      tl.to(
        n1GroupRef.current,
        { opacity: 0, y: -10, duration: 0.055, ease: "power2.in" },
        "identityOut"
      );

      // 75–92%: Narrative 02 — "A man who sees chaos not as an end, / but as an opportunity."
      tl.to(
        n2Line1Ref.current,
        { opacity: 1, y: 0, duration: 0.06, ease: "power2.out" },
        "ambitionIn"
      );
      tl.to(
        n2Line2Ref.current,
        { opacity: 1, y: 0, duration: 0.065, ease: "power2.out" },
        0.84
      );
    }, section);

    if (!prefersReducedMotion) {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }

    const handleLoadedMetadata = () => {
      if (prefersReducedMotion) {
        scrubber1.seekProgress(0.92, true);
      } else if (isTriggerActive) {
        scrubber1.seekProgress(video1Proxy.progress, true);
      }
    };

    if (video1.readyState >= 1) {
      handleLoadedMetadata();
    } else {
      video1.addEventListener("loadedmetadata", handleLoadedMetadata, {
        once: true,
      });
    }

    return () => {
      video1.removeEventListener("loadedmetadata", handleLoadedMetadata);
      scrubber1.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Chapter 03 — The Rise of Doom"
      className="relative h-[100svh] w-full overflow-hidden bg-[#080B0A]"
    >
      {/* Scene 01 Layer: The Man Behind the Mask */}
      <div ref={scene1LayerRef} className="absolute inset-0">
        <video
          ref={video1Ref}
          src="/videos/story/doom-mask-reveal-optimized.mp4"
          className="absolute inset-0 h-full w-full object-cover object-[62%_28%] md:object-center"
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="doom-ch3-vignette pointer-events-none absolute inset-0"
        />
      </div>

      {/* Shared Darkness Transition Veil */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[#080B0A]"
      />

      {/* Chapter 03 Introduction */}
      <div
        ref={headingGroupRef}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[13vh] text-center select-none sm:pb-[15vh]"
      >
        <span
          ref={labelRef}
          className="doom-chapter-label type-label tracking-[0.3em]"
        >
          CHAPTER 03
        </span>

        <h2 className="type-chapter-heading mt-3 flex flex-col items-center leading-[0.92] tracking-[0.04em] sm:mt-4">
          <span
            ref={headingLine1Ref}
            className="doom-ch3-heading-top block pb-0.5"
          >
            THE RISE OF
          </span>
          <span
            ref={headingLine2Ref}
            className="doom-ch3-heading-main block pb-1"
          >
            DOOM
          </span>
        </h2>

        <p
          ref={questionRef}
          className="doom-chapter-question type-body mt-4 sm:mt-5"
        >
          Who is the threat?
        </p>
      </div>

      {/* Narrative 01 — The Identity (lower-left on desktop to keep mask clear on right) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[14vh] text-center select-none sm:pb-[16vh] md:items-start md:pl-[8vw] md:text-left">
        <div
          ref={n1GroupRef}
          className="flex flex-col items-center md:items-start"
        >
          <p
            ref={n1Line1Ref}
            className="type-narrative doom-ch2-s2-lead leading-[1.24]"
          >
            From the shadows emerges
          </p>
          <span
            ref={n1DividerRef}
            aria-hidden="true"
            className="my-3 block h-px w-16 origin-center bg-gradient-to-r from-[#C6AC7C]/80 via-[#82AE90]/60 to-transparent md:origin-left"
          />
          <p
            ref={n1Line2Ref}
            className="type-narrative doom-ch3-identity-name pb-1 leading-[1.15]"
          >
            Victor von Doom.
          </p>
        </div>
      </div>

      {/* Narrative 02 — The Ambition (lower-center over dark tunic) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-[10vh] text-center select-none sm:pb-[12vh]">
        <div ref={n2GroupRef} className="flex flex-col items-center">
          <p
            ref={n2Line1Ref}
            className="type-narrative doom-ch2-s2-lead max-w-3xl leading-[1.24]"
          >
            <span className="block">A man who sees chaos</span>
            <span className="block">not as an end,</span>
          </p>
          <p
            ref={n2Line2Ref}
            className="type-narrative doom-ch3-ambition-emphasis mt-2 leading-[1.18]"
          >
            but as an opportunity.
          </p>
        </div>
      </div>
    </section>
  );
}
