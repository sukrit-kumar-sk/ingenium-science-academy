"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavbarProps {
  /** Center navigation links (customizable via props). */
  links?: NavLinkItem[];
  /** Brand logo destination. */
  brandHref?: string;
  /** Secondary login action. */
  loginHref?: string;
  loginLabel?: string;
  /** Primary register CTA. */
  ctaHref?: string;
  ctaLabel?: string;
  /** Toggle right-side Log in / Register buttons. */
  showAuthActions?: boolean;
  /** Force the scrolled frosted-glass appearance (e.g. for previews). */
  forceScrolled?: boolean;
  className?: string;
}

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Curriculum", href: "/curriculum" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

const OVERLAY_EASE = [0.2, 0.8, 0.2, 1] as const;

/**
 * Sticky 72px public navbar (DESIGN.md §8):
 * - Transparent over hero, smoothly transitions to frosted glass + border after 40px scroll.
 * - Left: BrandLogo. Center: nav links with active gold dot indicator.
 * - Right: Log in (ghost) + Register (primary, sm).
 * - Mobile: hamburger -> full-screen frosted glass overlay menu with staggered links & Register CTA.
 */
export function Navbar({
  links = DEFAULT_NAV_LINKS,
  brandHref = "/",
  loginHref = "/login",
  loginLabel = "Log in",
  ctaHref = "/register",
  ctaLabel = "Register",
  showAuthActions = true,
  forceScrolled = false,
  className,
}: NavbarProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isScrolled = forceScrolled || scrolled;

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (forceScrolled) return;

    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [forceScrolled]);

  // Escape-to-close, body scroll lock, and accessible focus management
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMenu = () => {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 h-[72px] w-full transition-all duration-250",
          isScrolled
            ? "border-b border-white/12 bg-space-950/95 shadow-[0_8px_32px_rgba(6,11,31,0.75)] backdrop-blur-2xl"
            : "border-b border-transparent bg-transparent",
          className
        )}
      >
        <div className="mx-auto flex h-full w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Brand lockup */}
          <Link
            href={brandHref}
            aria-label="Ingenium Science Academy home"
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
          >
            <BrandLogo variant="horizontal" size="sm" className="sm:hidden" />
            <BrandLogo
              variant="horizontal"
              size="md"
              className="hidden sm:inline-flex"
            />
          </Link>

          {/* Center: Desktop links with active gold dot indicator */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {links.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex min-h-[36px] flex-col items-center justify-center rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                    active
                      ? "text-ink-50"
                      : "text-ink-300 hover:bg-white/5 hover:text-ink-50"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 size-1.5 rounded-full bg-gold-500 shadow-[0_0_8px_rgba(245,185,53,0.9)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Desktop auth actions */}
          {showAuthActions && (
            <div className="hidden items-center gap-2 lg:flex">
              <Button variant="ghost" size="sm" asChild>
                <Link href={loginHref}>{loginLabel}</Link>
              </Button>
              <Button variant="primary" size="sm" asChild>
                <Link href={ctaHref}>{ctaLabel}</Link>
              </Button>
            </div>
          )}

          {/* Mobile/tablet hamburger trigger */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-overlay"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-space-800/70 text-ink-50 backdrop-blur-md transition-colors duration-150 hover:border-cyan-400/40 hover:text-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 lg:hidden"
          >
            <Menu className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Full-screen frosted glass mobile overlay menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.22,
              ease: OVERLAY_EASE,
            }}
            className="fixed inset-0 z-50 flex flex-col bg-space-950/92 backdrop-blur-2xl lg:hidden"
          >
            {/* Overlay top bar */}
            <div className="mx-auto flex h-[72px] w-full max-w-[1200px] shrink-0 items-center justify-between px-4 sm:px-6">
              <Link
                href={brandHref}
                onClick={() => setMobileOpen(false)}
                aria-label="Ingenium Science Academy home"
                className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
              >
                <BrandLogo variant="horizontal" size="sm" />
              </Link>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeMenu}
                aria-label="Close navigation menu"
                className="inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-space-800/80 text-ink-50 transition-colors duration-150 hover:border-cyan-400/40 hover:text-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Staggered mobile navigation links */}
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-2 px-6 py-6"
            >
              {links.map((item, idx) => {
                const active = isActive(item.href);
                return (
                  <motion.div
                    key={item.href + item.label}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.35,
                      delay: shouldReduceMotion ? 0 : idx * 0.055,
                      ease: OVERLAY_EASE,
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[56px] items-center justify-between rounded-2xl px-4 font-heading text-2xl font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                        active
                          ? "border border-gold-500/30 bg-gold-500/12 text-ink-50"
                          : "text-ink-300 hover:bg-white/5 hover:text-ink-50"
                      )}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="size-2.5 rounded-full bg-gold-500 shadow-[0_0_10px_rgba(245,185,53,0.9)]"
                        />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Bottom CTA area */}
            {showAuthActions && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.35,
                  delay: shouldReduceMotion ? 0 : links.length * 0.055 + 0.04,
                  ease: OVERLAY_EASE,
                }}
                className="mx-auto flex w-full max-w-md shrink-0 flex-col gap-3 border-t border-white/10 px-6 pt-5 pb-8"
              >
                <Button variant="primary" size="lg" className="w-full" asChild>
                  <Link href={ctaHref} onClick={() => setMobileOpen(false)}>
                    {ctaLabel}
                  </Link>
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  asChild
                >
                  <Link href={loginHref} onClick={() => setMobileOpen(false)}>
                    {loginLabel}
                  </Link>
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
