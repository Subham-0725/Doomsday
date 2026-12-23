"use client";

import { useCallback, useEffect, useState } from "react";
import { getFactionTransitionById } from "../data/factionTransitions";

export function hasSeenFactionTransition(storageKey) {
  if (typeof window === "undefined" || !storageKey) return false;
  try {
    return window.sessionStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

export function markFactionTransitionSeen(storageKey) {
  if (typeof window === "undefined" || !storageKey) return;
  try {
    window.sessionStorage.setItem(storageKey, "1");
  } catch {
    // Ignore storage quota/privacy restrictions gracefully.
  }
}

/**
 * Reusable controller for faction chapter transitions.
 * Preview mode NEVER reads or writes production sessionStorage flags.
 */
export function useFactionTransition({ previewTransitionId = null } = {}) {
  const [activeTransition, setActiveTransition] = useState(null);
  const [isPreview, setIsPreview] = useState(false);

  // Sync dev-only query preview on client mount without synchronous setState in effect.
  useEffect(() => {
    if (!previewTransitionId) return;
    const config = getFactionTransitionById(previewTransitionId);
    if (!config) return;
    const rafId = window.requestAnimationFrame(() => {
      setIsPreview(true);
      setActiveTransition(config);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [previewTransitionId]);

  const startTransition = useCallback((config) => {
    if (!config) return;
    setIsPreview(false);
    setActiveTransition(config);
  }, []);

  const completeTransition = useCallback(() => {
    if (activeTransition && !isPreview) {
      markFactionTransitionSeen(activeTransition.sessionStorageKey);
    }
    setActiveTransition(null);
    setIsPreview(false);
  }, [activeTransition, isPreview]);

  const cancelTransition = useCallback(() => {
    setActiveTransition(null);
    setIsPreview(false);
  }, []);

  return {
    activeTransition,
    isPreview,
    startTransition,
    completeTransition,
    cancelTransition,
  };
}
