"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const emeraldGlowRef = useRef(null);
  const titleGroupRef = useRef(null);
  const sagaRef = useRef(null);
  const subtitleRef = useRef(null);
  const mainTitleRef = useRef(null);
  const diamondRef = useRef(null);
  const leftLineRef = useRef(null);
  const rightLineRef = useRef(null);
  const taglineLine1Ref = useRef(null);
  const taglineLine2Ref = useRef(null);
  const scrollIndicatorRef = useRef(null);
  const exitVeilRef = useRef(null);

  const targetTimeRef = useRef(0);
  const hasPendingSeekRef = useRef(false);
  const isActiveRef = useRef(true);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    // Ensure the video never plays or loops independently
    video.pause();

    const getSafeMax = () => {
      const dur =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : 7.9;
      return Math.max(dur - 0.03, 0);
    };

    const seekToProgress = (progress, force = false) => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      if (!force && !isActiveRef.current) return;

      const safeMax = getSafeMax();
      const clampedProgress = Math.min(Math.max(progress, 0), 1);
      const clampedTime = clampedProgress * safeMax;

      targetTimeRef.current = clampedTime;

      if (video.seeking) {
        hasPendingSeekRef.current = true;
        return;
      }

      if (Math.abs(video.currentTime - clampedTime) > 0.016) {
        hasPendingSeekRef.current = false;
        video.currentTime = clampedTime;
      }
    };

    const handleSeeked = () => {
      if (
        hasPendingSeekRef.current &&
        Number.isFinite(video.duration) &&
        Math.abs(video.currentTime - targetTimeRef.current) > 0.016
      ) {
        hasPendingSeekRef.current = false;
        video.currentTime = targetTimeRef.current;
      }
    };

    video.addEventListener("seeked", handleSeeked);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const videoProxy = { progress: 0 };

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            titleGroupRef.current,
            sagaRef.current,
            subtitleRef.current,
            mainTitleRef.current,
            diamondRef.current,
            leftLineRef.current,
            rightLineRef.current,
            taglineLine1Ref.current,
            taglineLine2Ref.current,
            emeraldGlowRef.current,
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
            scaleX: 1,
            clipPath: "inset(0% 0% 0% 0%)",
          }
        );
        gsap.set(scrollIndicatorRef.current, { opacity: 0 });
        seekToProgress(0.55, true);
        return;
      }

      // 0–15%: Imperial introduction — hide all title, ornament & tagline elements
      gsap.set(sagaRef.current, {
        opacity: 0,
        y: 8,
        letterSpacing: "0.52em",
      });
      gsap.set(subtitleRef.current, {
        opacity: 0,
        y: 12,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set(mainTitleRef.current, {
        opacity: 0,
        y: 14,
        clipPath: "inset(0% 0% 100% 0%)",
      });
      gsap.set(diamondRef.current, { opacity: 0, scale: 0.6 });
      gsap.set([leftLineRef.current, rightLineRef.current], {
        opacity: 0,
        scaleX: 0,
      });
      gsap.set([taglineLine1Ref.current, taglineLine2Ref.current], {
        opacity: 0,
        y: 10,
      });
      gsap.set(emeraldGlowRef.current, { opacity: 0 });
      gsap.set(overlayRef.current, { opacity: 0.65 });
      gsap.set(scrollIndicatorRef.current, { opacity: 1, y: 0 });
      gsap.set(exitVeilRef.current, { opacity: 0 });

      // Single authoritative scroll-driven timeline for video + typography
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          id: "hero",
          refreshPriority: 30,
          trigger: section,
          start: "top top",
          end: "+=280%",
          pin: true,
          scrub: 0.25,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            isActiveRef.current = self.isActive;
            if (self.isActive) {
              seekToProgress(videoProxy.progress, true);
            }
          },
        },
      });

      // Video scrubbing across 0% -> 100% of the timeline
      tl.to(
        videoProxy,
        {
          progress: 1,
          duration: 1,
          ease: "none",
          onUpdate: () => seekToProgress(videoProxy.progress),
        },
        0
      );

        // Fade scroll indicator naturally as reveal begins (10–20%)
        tl.to(
          scrollIndicatorRef.current,
          { opacity: 0, y: 8, duration: 0.1, ease: "power1.in" },
          0.1
        );

        // 15–25%: Multiverse introduction — "THE MULTIVERSE SAGA"
        tl.to(
          sagaRef.current,
          {
            opacity: 1,
            y: 0,
            letterSpacing: "0.42em",
            duration: 0.1,
          },
          0.15
        );

        // 25–40%: Rising tension — "THE RISE OF"
        tl.to(
          subtitleRef.current,
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.15,
          },
          0.25
        );

        // 40–55%: Doom reveal — "DOOM" cinematic masking + subtle lighting
        tl.to(
          mainTitleRef.current,
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.15,
            ease: "power3.out",
          },
          0.4
        );
        tl.to(
          emeraldGlowRef.current,
          { opacity: 0.88, duration: 0.18, ease: "power1.out" },
          0.42
        );

        // 55–65%: Royal ornament — diamond first, then lines expanding outward
        tl.to(
          diamondRef.current,
          { opacity: 1, scale: 1, duration: 0.06, ease: "power2.out" },
          0.55
        );
        tl.to(
          [leftLineRef.current, rightLineRef.current],
          { opacity: 1, scaleX: 1, duration: 0.08, ease: "power2.out" },
          0.57
        );

        // 65–80%: Narrative reveal — staggered two-line tagline
        tl.to(
          taglineLine1Ref.current,
          { opacity: 1, y: 0, duration: 0.09 },
          0.65
        );
        tl.to(
          taglineLine2Ref.current,
          { opacity: 1, y: 0, duration: 0.09 },
          0.71
        );

        // 80–100%: Cinematic climax — hold complete composition, then
        // fade briefly through darkness at the very end for seamless handoff
        tl.to(
          overlayRef.current,
          { opacity: 0.88, duration: 0.1, ease: "none" },
          0.86
        );
        tl.to(
          exitVeilRef.current,
          { opacity: 0.78, duration: 0.045, ease: "power1.in" },
          0.955
        );
    }, section);

    if (!prefersReducedMotion) {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }

    const handleLoadedMetadata = () => {
      if (prefersReducedMotion) {
        seekToProgress(0.55, true);
      } else if (isActiveRef.current) {
        seekToProgress(videoProxy.progress, true);
      }
    };

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    } else {
      video.addEventListener("loadedmetadata", handleLoadedMetadata, {
        once: true,
      });
    }

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("seeked", handleSeeked);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Avengers: Doomsday — The Rise of Doom"
      className="relative h-[100svh] w-full overflow-hidden bg-[#080C09]"
    >
      {/* Optimized Web-Ready Throne-Room Video */}
      <video
        ref={videoRef}
        src="/videos/reign-of-doom-optimized.mp4"
        className="absolute inset-0 h-full w-full object-cover object-[50%_38%] md:object-center"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      {/* Selective Top/Bottom Gradient Overlay (preserves throne-room lighting) */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="doom-hero-vignette pointer-events-none absolute inset-0"
      />

      {/* Localized Lower-Third Contrast Aura */}
      <div
        ref={emeraldGlowRef}
        aria-hidden="true"
        className="doom-hero-emerald-aura pointer-events-none absolute inset-0 opacity-0"
      />

      {/* Lower-Third Cinematic Title & Narrative Composition */}
      <div
        ref={titleGroupRef}
        className="doom-hero-safe-stack relative z-10 flex h-full w-full flex-col items-center justify-end px-6 pb-[7vh] text-center select-none sm:pb-[8vh] md:pb-[7vh]"
      >
        <p
          ref={sagaRef}
          className="doom-hero-saga type-label tracking-[0.42em]"
        >
          THE MULTIVERSE SAGA
        </p>

        <h1 className="mt-2 flex flex-col items-center sm:mt-2.5">
          <span
            ref={subtitleRef}
            className="doom-hero-subtitle type-royal-subtitle tracking-[0.4em] uppercase"
          >
            THE RISE OF
          </span>

          <span
            ref={mainTitleRef}
            className="doom-hero-title type-royal-title mt-1 leading-[0.9] tracking-[0.18em] uppercase sm:mt-1.5"
          >
            DOOM
          </span>
        </h1>

        {/* Royal Ornamental Divider */}
        <div
          aria-hidden="true"
          className="my-3 flex w-full max-w-[16rem] items-center justify-center gap-3 sm:my-4 sm:max-w-[22rem]"
        >
          <span
            ref={leftLineRef}
            className="h-px flex-1 origin-right bg-gradient-to-l from-[#D4B475]/90 via-[#D4B475]/45 to-transparent"
          />
          <svg
            ref={diamondRef}
            viewBox="0 0 24 24"
            fill="none"
            className="h-3.5 w-3.5 shrink-0 text-[#D4B475]"
          >
            <path
              d="M12 2L20 12L12 22L4 12L12 2Z"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path d="M12 7.5L15.5 12L12 16.5L8.5 12L12 7.5Z" fill="currentColor" />
          </svg>
          <span
            ref={rightLineRef}
            className="h-px flex-1 origin-left bg-gradient-to-r from-[#D4B475]/90 via-[#D4B475]/45 to-transparent"
          />
        </div>

        {/* Narrative Tagline */}
        <p className="doom-hero-tagline type-narrative max-w-xl leading-[1.32]">
          <span ref={taglineLine1Ref} className="block text-[#F2EEE4]">
            When gods fall and worlds collide,
          </span>
          <span ref={taglineLine2Ref} className="block text-[#C6AC7C]">
            only Doom shall reign.
          </span>
        </p>
      </div>

      {/* Antique-Gold Scroll Indicator with Animated Downward Chevron */}
      <div
        ref={scrollIndicatorRef}
        aria-hidden="true"
        className="doom-hero-scroll-cue pointer-events-none absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 sm:bottom-[max(1.75rem,env(safe-area-inset-bottom))]"
      >
        <p className="type-label text-[11px] tracking-[0.36em] text-[#C6AC7C]/90 sm:text-xs">
          SCROLL TO REVEAL
        </p>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="doom-scroll-chevron h-4 w-4 text-[#D4B475]"
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Outgoing Darkness Transition Veil (for seamless Hero -> Chapter 01 handoff) */}
      <div
        ref={exitVeilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-[#080C09] opacity-0"
      />
    </section>
  );
}
