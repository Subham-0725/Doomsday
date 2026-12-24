"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "The Story", href: "/story" },
  { name: "Characters", href: "/characters" },
  { name: "Multiverse", href: "/multiverse" },
];

function isRouteActive(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleButtonRef = useRef(null);
  const firstMobileLinkRef = useRef(null);
  const wasMenuOpenRef = useRef(false);

  // Track scroll position for progressive dark-emerald backdrop blur
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 12;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    const frameId = window.requestAnimationFrame(handleScroll);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Manage body scroll lock, Escape key, resize close, and focus restoration
  useEffect(() => {
    if (!isMenuOpen) {
      if (wasMenuOpenRef.current) {
        wasMenuOpenRef.current = false;
        toggleButtonRef.current?.focus();
      }
      return;
    }

    wasMenuOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      firstMobileLinkRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <header
        className={`doom-navbar fixed top-0 left-0 z-50 w-full pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] ${
          isScrolled || isMenuOpen ? "doom-navbar--scrolled" : ""
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8 sm:py-5 md:px-10 md:py-6"
        >
          {/* Cinematic Logo */}
          <Link
            href="/"
            onClick={closeMenu}
            aria-label="Avengers: Doomsday — Home"
            style={{ "--doom-delay": "0ms" }}
            className="doom-nav-reveal doom-logo-link group flex flex-col leading-none select-none"
          >
            <span className="text-[11px] font-medium tracking-[0.44em] text-[#9BAAA0] transition-colors duration-300 group-hover:text-[#C0C8C2] sm:text-xs">
              AVENGERS
            </span>
            <span className="doom-logo-shiny mt-1 text-xl font-bold tracking-[0.16em] sm:text-2xl">
              DOOMSDAY
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link, index) => {
              const active = isRouteActive(pathname, link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  style={{ "--doom-delay": `${90 + index * 65}ms` }}
                  className={`doom-nav-reveal doom-nav-link py-1 text-sm font-medium tracking-[0.08em] uppercase ${
                    active ? "doom-nav-link--active" : ""
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Mobile Hamburger / Close Toggle */}
          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav-overlay"
            aria-label={
              isMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            style={{ "--doom-delay": "90ms" }}
            className="doom-nav-reveal doom-mobile-toggle relative flex h-11 w-11 items-center justify-center md:hidden"
          >
            <span className="sr-only">
              {isMenuOpen ? "Close menu" : "Open menu"}
            </span>
            <span className="relative flex h-5 w-6 flex-col items-center justify-center">
              <span
                className={`doom-hamburger-line absolute h-[1.5px] w-6 rounded-full bg-[#C0C8C2] transition-all duration-300 ease-out ${
                  isMenuOpen
                    ? "translate-y-0 rotate-45 bg-[#83D6A0]"
                    : "-translate-y-2 rotate-0"
                }`}
              />
              <span
                className={`doom-hamburger-line absolute h-[1.5px] w-6 rounded-full bg-[#C0C8C2] transition-all duration-200 ease-out ${
                  isMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                }`}
              />
              <span
                className={`doom-hamburger-line absolute h-[1.5px] w-6 rounded-full bg-[#C0C8C2] transition-all duration-300 ease-out ${
                  isMenuOpen
                    ? "translate-y-0 -rotate-45 bg-[#83D6A0]"
                    : "translate-y-2 rotate-0"
                }`}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* Mobile Staggered Navigation Overlay */}
      <div
        id="mobile-nav-overlay"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!isMenuOpen}
        className={`doom-mobile-overlay fixed inset-0 z-40 flex flex-col justify-center px-8 pt-24 pb-12 md:hidden ${
          isMenuOpen ? "doom-mobile-overlay--open" : ""
        }`}
      >
        <div className="mx-auto flex w-full max-w-md flex-col gap-6">
          <div className="h-px w-12 bg-linear-to-r from-[#83D6A0]/70 to-transparent" />

          <ul className="flex flex-col gap-3">
            {NAV_LINKS.map((link, index) => {
              const active = isRouteActive(pathname, link.href);

              return (
                <li
                  key={link.name}
                  style={{ "--doom-mobile-delay": `${90 + index * 65}ms` }}
                  className="doom-mobile-item"
                >
                  <Link
                    ref={index === 0 ? firstMobileLinkRef : undefined}
                    href={link.href}
                    tabIndex={isMenuOpen ? 0 : -1}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={`doom-mobile-link flex min-h-12 items-center justify-between border-b border-[#C0C8C2]/10 py-3 text-2xl font-semibold tracking-widest uppercase ${
                      active ? "doom-mobile-link--active" : ""
                    }`}
                  >
                    <span>{link.name}</span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${
                        active
                          ? "bg-[#83D6A0] opacity-100 shadow-[0_0_8px_#83D6A0]"
                          : "bg-[#387C50] opacity-0"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
