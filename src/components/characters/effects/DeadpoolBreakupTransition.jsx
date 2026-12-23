"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bangers, Comic_Neue, Kalam, Special_Elite } from "next/font/google";
import gsap from "gsap";
import styles from "./DeadpoolBreakupTransition.module.css";

const bangers = Bangers({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dp-bangers",
});

const comicNeue = Comic_Neue({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-dp-comic",
});

const kalam = Kalam({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-dp-kalam",
});

const specialElite = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dp-typewriter",
});

const fontVars = `${bangers.variable} ${comicNeue.variable} ${kalam.variable} ${specialElite.variable}`;

export const DEADPOOL_BREAKUP_STORAGE_KEY = "deadpool-breakup-experience-seen";

let memoryBreakupSeen = false;

export function hasSeenDeadpoolBreakup() {
  if (memoryBreakupSeen) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DEADPOOL_BREAKUP_STORAGE_KEY) === "true";
  } catch {
    return memoryBreakupSeen;
  }
}

export function markDeadpoolBreakupSeen() {
  memoryBreakupSeen = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(DEADPOOL_BREAKUP_STORAGE_KEY, "true");
  } catch {
    // Safe in-memory fallback when sessionStorage is unavailable
  }
}

const CONFETTI_ITEMS = [
  { left: "12%", color: "#DC2626", delay: "0s" },
  { left: "24%", color: "#FBBF24", delay: "0.08s" },
  { left: "36%", color: "#FF4545", delay: "0.14s" },
  { left: "50%", color: "#C6AC7C", delay: "0.04s" },
  { left: "64%", color: "#DC2626", delay: "0.12s" },
  { left: "78%", color: "#FBBF24", delay: "0.06s" },
  { left: "88%", color: "#E5E7EB", delay: "0.16s" },
];

export default function DeadpoolBreakupTransition({
  onStay,
  onProceed,
  onSkip,
  onPrepareAssets,
}) {
  const [stage, setStage] = useState("initial-complaint");
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const stampRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const doneRef = useRef(false);

  // Preload Mister Fantastic assets in background while user reads.
  useEffect(() => {
    onPrepareAssets?.();
  }, [onPrepareAssets]);

  // Lock background scroll cleanly while overlay is open.
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  const finish = useCallback(
    (outcome) => {
      if (doneRef.current) return;
      doneRef.current = true;
      markDeadpoolBreakupSeen();

      const run = () => {
        if (outcome === "stay") onStay?.();
        else if (outcome === "skip") onSkip?.();
        else onProceed?.();
      };

      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion || !overlayRef.current) {
        run();
        return;
      }

      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.24,
        ease: "power2.in",
        onComplete: run,
      });
    },
    [onStay, onProceed, onSkip]
  );

  // Escape key skips the breakup experience immediately.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish("skip");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finish]);

  // Focus management & crisp comic stage typography entrance animation.
  useLayoutEffect(() => {
    primaryBtnRef.current?.focus();
    const panel = panelRef.current;
    if (!panel) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      if (stage === "breakup-invoice") {
        gsap.fromTo(
          panel,
          { opacity: 0, y: -48, rotate: -3 },
          { opacity: 1, y: 0, rotate: 1.2, duration: 0.42, ease: "power3.out" }
        );
      } else {
        gsap.fromTo(
          panel,
          { opacity: 0, scale: 0.94, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(1.3)" }
        );
      }

      const lines = panel.querySelectorAll("[data-dp-line]");
      if (lines.length) {
        gsap.fromTo(
          lines,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.26, stagger: 0.055, delay: 0.1, ease: "power2.out" }
        );
      }

      if (stampRef.current) {
        gsap.fromTo(
          stampRef.current,
          { opacity: 0, scale: 1.85, rotate: -22 },
          { opacity: 0.95, scale: 1, rotate: -10, duration: 0.24, delay: 0.24, ease: "power4.out" }
        );
      }
    }, panel);

    return () => ctx.revert();
  }, [stage]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Deadpool breakup interruption"
      data-lenis-prevent
      className={`${styles.overlay} ${fontVars}`}
    >
      <div className={styles.halftone} aria-hidden="true" />

      <button
        type="button"
        onClick={() => finish("skip")}
        className={styles.skipButton}
      >
        Skip this emotional disaster
      </button>

      {/* Stage One — EXCUSE ME?! */}
      {stage === "initial-complaint" && (
        <div ref={panelRef} className={`${styles.panel} ${styles.tiltLeft}`}>
          <div className={styles.headingWrap}>
            <h2 className={styles.comicHeading}>EXCUSE ME?!</h2>
            <svg viewBox="0 0 260 18" className={styles.doubleUnderline} aria-hidden="true">
              <path d="M8 7 C78 2, 182 11, 252 5" stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M18 14 C88 10, 174 16, 240 12" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          <div className={styles.comicDialogue}>
            <p data-dp-line>
              You clicked <span className={styles.loudWord}>NEXT?</span>
            </p>
            <p data-dp-line>
              After all those{" "}
              <span className={styles.markedUnderline}>expensive</span> animations?
            </p>
            <p data-dp-line className={styles.exaggeratedLine}>
              The swords? The graffiti?
            </p>
            <p data-dp-line className={styles.handAside}>
              The developer&apos;s questionable sleep schedule?
            </p>
            <p data-dp-line className={styles.pedroLine}>
              And for{" "}
              <span className={styles.pedroCircleWrap}>
                <strong className={styles.pedroName}>PEDRO PASCAL</strong>
                <svg viewBox="0 0 220 56" className={styles.markerCircle} aria-hidden="true">
                  <ellipse cx="110" cy="28" rx="102" ry="22" stroke="#DC2626" strokeWidth="2.6" fill="none" transform="rotate(-2 110 28)" />
                </svg>
              </span>
              ?!
            </p>
            <p data-dp-line className={styles.confession}>
              Okay. Fair. He&apos;s very handsome.
            </p>
          </div>

          <button
            ref={primaryBtnRef}
            type="button"
            onClick={() => setStage("loyalty-report")}
            className={styles.comicBtnDark}
          >
            It&apos;s literally just a website, Wade.
          </button>
        </div>
      )}

      {/* Stage Two — ERROR 404: LOYALTY NOT FOUND */}
      {stage === "loyalty-report" && (
        <div ref={panelRef} className={`${styles.panel} ${styles.reportPanel}`}>
          <div className={styles.reportTop}>
            <div>
              <p className={styles.reportEyebrow}>Deadpool Technical Support</p>
              <h2 className={styles.errorHeading}>ERROR 404</h2>
              <p className={styles.errorSub}>LOYALTY NOT FOUND</p>
            </div>
            <span ref={stampRef} className={styles.stampRejected} aria-hidden="true">
              REJECTED
            </span>
          </div>

          <div className={styles.reportBox}>
            <div data-dp-line className={styles.reportRow}>
              <span>Current character:</span>
              <strong className={styles.inkStrong}>A national treasure</strong>
            </div>
            <div data-dp-line className={styles.reportRow}>
              <span>Next character:</span>
              <span className={styles.markedUnderline}>A human charging cable</span>
            </div>
            <div data-dp-line className={styles.reportRow}>
              <span>User&apos;s taste:</span>
              <span className={styles.ovalCrimson}>Under investigation</span>
            </div>
            <p data-dp-line className={styles.reportFoot}>
              Please reconsider your life choices.
            </p>
          </div>

          <p data-dp-line className={styles.markerCorrection}>
            User has terrible taste.
          </p>

          <div className={styles.choiceRow}>
            <button
              ref={primaryBtnRef}
              type="button"
              onClick={() => setStage("stay-celebration")}
              className={styles.comicBtnDark}
            >
              Fine. Deadpool is the best.
            </button>
            <button
              type="button"
              onClick={() => setStage("betrayal-response")}
              className={styles.comicBtnRed}
            >
              Pedro Pascal supremacy.
            </button>
          </div>
        </div>
      )}

      {/* Branch A — Stay Celebration */}
      {stage === "stay-celebration" && (
        <div ref={panelRef} className={`${styles.panel} ${styles.tiltRight}`}>
          <div className={styles.confettiLayer} aria-hidden="true">
            {CONFETTI_ITEMS.map((c, idx) => (
              <span
                key={idx}
                className={styles.confetti}
                style={{ left: c.left, background: c.color, animationDelay: c.delay }}
              />
            ))}
          </div>

          <div className={styles.correctStack}>
            <h2 className={styles.comicHeadingLine}>CORRECT</h2>
            <h2 className={`${styles.comicHeadingLine} ${styles.answerOffset}`}>ANSWER!</h2>
          </div>

          <div className={styles.comicDialogue}>
            <p data-dp-line>Congratulations!</p>
            <p data-dp-line>
              You&apos;ve unlocked{" "}
              <span className={styles.loudUnderline}>ABSOLUTELY NOTHING.</span>
            </p>
            <p data-dp-line>Except my unconditional love.</p>
            <p data-dp-line className={styles.confession}>
              And possibly a restraining order.
            </p>
          </div>

          <div className={styles.stampRow}>
            <span ref={stampRef} className={styles.stampApproved} aria-hidden="true">
              APPROVED
            </span>
          </div>

          <button
            ref={primaryBtnRef}
            type="button"
            onClick={() => finish("stay")}
            className={styles.comicBtnRed}
          >
            Return to this national treasure
          </button>
        </div>
      )}

      {/* Branch B — Betrayal Response */}
      {stage === "betrayal-response" && (
        <div ref={panelRef} className={`${styles.panel} ${styles.tiltLeft}`}>
          <svg viewBox="0 0 180 120" className={styles.brokenHeart} aria-hidden="true">
            <g className={styles.heartLeft}>
              <path
                d="M90 104 L30 50 C14 34, 24 12, 48 12 C64 12, 78 24, 90 38 L82 62 L90 78 Z"
                fill="#DC2626"
                stroke="#171717"
                strokeWidth="3"
              />
            </g>
            <g className={styles.heartRight}>
              <path
                d="M90 104 L150 50 C166 34, 156 12, 132 12 C116 12, 102 24, 90 38 L82 62 L90 78 Z"
                fill="#991B1B"
                stroke="#171717"
                strokeWidth="3"
              />
            </g>
            <rect
              x="64"
              y="46"
              width="52"
              height="16"
              rx="2"
              transform="rotate(-12 90 54)"
              fill="#C0C5CE"
              opacity="0.92"
              className={styles.ductTape}
            />
          </svg>

          <h2 className={styles.comicHeading}>WOW. BETRAYAL.</h2>

          <div className={styles.comicDialogue}>
            <p data-dp-line>
              <span className={styles.markedUnderline}>Even Wolverine</span> stayed longer.
            </p>
            <p data-dp-line>
              Fine. Go meet your{" "}
              <strong className={styles.crimsonInline}>stretchy boyfriend.</strong>
            </p>
            <p data-dp-line>Ask him to stretch your attention span.</p>
            <p data-dp-line className={styles.cryingLine}>I&apos;m not crying.</p>
            <p data-dp-line className={styles.condensationLine}>
              It&apos;s condensation inside the mask.
            </p>
          </div>

          <button
            ref={primaryBtnRef}
            type="button"
            onClick={() => setStage("breakup-invoice")}
            className={styles.comicBtnDark}
          >
            Are you done?
          </button>
        </div>
      )}

      {/* Stage Three — Official Breakup Invoice */}
      {stage === "breakup-invoice" && (
        <div ref={panelRef} className={styles.receiptPanel}>
          <p className={styles.receiptDisclaimer}>
            Fictional comic prop — $0 actually charged
          </p>
          <h2 className={styles.receiptTitle}>OFFICIAL BREAKUP INVOICE</h2>
          <div className={styles.receiptRule} />

          <div className={styles.receiptLines}>
            <div data-dp-line className={styles.receiptRow}>
              <span>Emotional damage</span>
              <span className={styles.price}>$999</span>
            </div>
            <div data-dp-line className={styles.receiptRow}>
              <span>Wasted animations</span>
              <span className={styles.price}>$499</span>
            </div>
            <div data-dp-line className={styles.receiptRow}>
              <span>Replacing me with Pedro</span>
              <span className={styles.price}>$2,000</span>
            </div>
            <div data-dp-line className={styles.receiptRow}>
              <span>My dignity</span>
              <span className={styles.price}>Unavailable</span>
            </div>
          </div>

          <div className={styles.receiptRule} />
          <p data-dp-line className={styles.receiptTotal}>
            TOTAL: ONE BROKEN HEART
          </p>

          <button
            ref={primaryBtnRef}
            type="button"
            onClick={() => finish("proceed")}
            className={styles.comicBtnRed}
          >
            Put it on Wolverine&apos;s tab.
          </button>
        </div>
      )}
    </div>
  );
}
