"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollProvider({ children }) {
  const pathname = usePathname();
  const lenisRef = useRef(null);
  const isFirstRouteRef = useRef(true);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      smoothWheel: true,
      lerp: 0.1,
      wheelMultiplier: 1,
      touchMultiplier: 1,
      syncTouch: false,
      infinite: false,
      orientation: "vertical",
      gestureOrientation: "vertical",
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    // Keep GSAP ScrollTrigger synced with Lenis's effective scroll position
    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time) => {
      // GSAP ticker provides seconds; Lenis expects milliseconds
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, []);

  // Clear stale momentum and refresh layout measurements on route changes.
  // When navigating via an intentional fresh entry (e.g. Home Multiverse Gateway),
  // reset both Lenis internal state and window scroll to 0 BEFORE ScrollTrigger refreshes
  // while preserving browser back/forward scroll restoration.
  useEffect(() => {
    if (isFirstRouteRef.current) {
      isFirstRouteRef.current = false;
      return;
    }

    const lenis = lenisRef.current;
    let freshEntry = false;
    try {
      if (pathname === "/multiverse" && window.sessionStorage.getItem("mv_fresh_entry") === "1") {
        window.sessionStorage.removeItem("mv_fresh_entry");
        freshEntry = true;
      }
    } catch {
      freshEntry = false;
    }

    if (freshEntry) {
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }
    }

    const frameId = window.requestAnimationFrame(() => {
      if (freshEntry) {
        window.scrollTo(0, 0);
        if (lenis) {
          lenis.scrollTo(0, { immediate: true, force: true });
        }
      }
      if (lenis) {
        lenis.stop();
        lenis.start();
        lenis.resize();
      }
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [pathname]);

  return children;
}
