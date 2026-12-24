"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MultiverseHero from "@/components/multiverse/hero/MultiverseHero";
import TVASection from "@/components/multiverse/tva/TVASection";
import IncursionSection from "@/components/multiverse/incursion/IncursionSection";
import YggdrasilSection from "@/components/multiverse/yggdrasil/YggdrasilSection";

/**
 * Coordinates the Multiverse Route narrative sequence so Chapter I ends cleanly
 * at the dimensional portal and downstream sections (TVA -> Incursion -> Yggdrasil)
 * mount only after the visitor enters Chapter II — The Multiverse Nexus.
 */
export default function MultiverseExperience() {
  // "INTRO" | "NEXUS_ENTRY" | "NEXUS" | "EXPEDITION"
  const [chapter, setChapter] = useState("INTRO");
  const prevChapterRef = useRef("INTRO");

  const handleChapterChange = useCallback((nextChapter) => {
    setChapter((prev) => (prev === nextChapter ? prev : nextChapter));
  }, []);

  // Keep Lenis / document scroll state cleanly synchronized with the active chapter.
  useEffect(() => {
    const prev = prevChapterRef.current;
    prevChapterRef.current = chapter;
    const lenis = typeof window !== "undefined" ? window.__lenis : null;

    if (chapter === "EXPEDITION") {
      // Prevent background page scrolling into TVA while exploring an expedition overlay.
      document.body.style.overflow = "hidden";
      lenis?.stop();
      return;
    }

    // Unlock document scrolling for INTRO, NEXUS_ENTRY, and NEXUS.
    document.body.style.overflow = "";
    lenis?.start();

    const shouldResetTop =
      (prev === "INTRO" && (chapter === "NEXUS_ENTRY" || chapter === "NEXUS")) ||
      (prev !== "INTRO" && chapter === "INTRO");

    if (shouldResetTop) {
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }
    }

    // Single rAF refresh after layout/mount changes so ScrollTrigger boundaries match actual heights.
    const frameId = window.requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [chapter]);

  // Safety cleanup if user navigates away mid-expedition.
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
    };
  }, []);

  const downstreamUnlocked = chapter !== "INTRO";

  return (
    <main className="min-h-screen w-full bg-[#030509] text-[#F2EEE4]">
      <MultiverseHero onChapterChange={handleChapterChange} />
      {downstreamUnlocked && (
        <>
          <TVASection />
          <IncursionSection />
          <YggdrasilSection />
        </>
      )}
    </main>
  );
}
