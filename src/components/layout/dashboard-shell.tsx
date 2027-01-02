"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";

export interface DashboardNavItem {
  /** Display label for the navigation item. */
  label: string;
  /** Optional concise label for the compact mobile bottom tab bar. */
  mobileLabel?: string;
  /** Destination URL. */
  href: string;
  /** Lucide icon element (e.g. <Home className="size-5" />). */
  icon: ReactNode;
  /** Optional small counter or badge pill. */
  badge?: string | number;
  /** Optional explicit active override; defaults to matching current pathname. */
  active?: boolean;
}

export type DashboardShellVariant = "student" | "parent" | "staff";

export interface DashboardShellProps {
  /** Navigation items displayed in the desktop sidebar and mobile bottom tab bar. */
  items: DashboardNavItem[];
  /** Main dashboard content. */
  children: ReactNode;
  /** Role preset controlling sizing & kid-first touch ergonomics (DESIGN.md §5 & §8). */
  variant?: DashboardShellVariant;
  /** Short workspace title shown under the logo (e.g. "Mission Control"). */
  roleLabel?: string;
  /** Optional destination when clicking the brand logo. */
  brandHref?: string;
  /** Optional top header bar rendered above main content. */
  header?: ReactNode;
  /** Optional announcement banner rendered at the top of the shell. */
  announcement?: ReactNode;
  /** Optional footer content at the bottom of the desktop sidebar (e.g. account/logout). */
  sidebarFooter?: ReactNode;
  /**
   * When true, renders self-contained inside a preview frame (no fixed viewport
   * bottom bar or min-h-screen) — ideal for styleguides and layout previews.
   */
  contained?: boolean;
  className?: string;
}

/**
 * Reusable Dashboard Shell (DESIGN.md §8):
 * - Desktop (lg+): 240px left sidebar (`space-800`) with icon + label items and active gold/cyan highlight.
 * - Mobile (<lg): Compact top bar + responsive bottom tab bar with >=56px touch targets.
 * - Student variant enlarges body text (>=18px) and touch targets (>=56px) for K-8 kids.
 */
export function DashboardShell({
  items,
  children,
  variant = "student",
  roleLabel,
  brandHref = "/",
  header,
  announcement,
  sidebarFooter,
  contained = false,
  className,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const isStudent = variant === "student";

  const isItemActive = (item: DashboardNavItem) => {
    if (typeof item.active === "boolean") return item.active;
    if (!pathname) return false;
    if (item.href === "/") return pathname === "/";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  // When there are >5 routes, show 4 primary destinations + a "More" drawer button
  const hasOverflowMenu = items.length > 5;
  const mobileItems = hasOverflowMenu ? items.slice(0, 4) : items.slice(0, 5);
  const overflowItems = hasOverflowMenu ? items.slice(4) : [];
  const isOverflowActive = overflowItems.some(isItemActive);

  return (
    <div
      className={cn(
        "relative flex w-full bg-space-950 text-ink-50",
        contained
          ? "min-h-[460px] flex-col overflow-hidden rounded-2xl border border-white/10 lg:flex-row"
          : "min-h-screen flex-col lg:flex-row",
        className
      )}
    >
      {/* Desktop Left Sidebar (240px, space-800 per DESIGN.md §8) */}
      <aside
        aria-label="Dashboard navigation"
        className={cn(
          "hidden w-[240px] shrink-0 flex-col border-r border-white/10 bg-space-800 lg:flex",
          !contained && "sticky top-0 h-screen"
        )}
      >
        <div className="flex flex-col gap-2 border-b border-white/8 px-5 py-5">
          <Link
            href={brandHref}
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
            aria-label="Ingenium Science Academy"
          >
            <BrandLogo variant="horizontal" size="sm" />
          </Link>
          {roleLabel && (
            <span className="mt-1 inline-flex w-fit items-center rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.1em] text-cyan-400 uppercase">
              {roleLabel}
            </span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1.5">
            {items.map((item) => {
              const active = isItemActive(item);
              return (
                <li key={item.href + item.label}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                      isStudent
                        ? "min-h-[56px] text-[18px] font-semibold"
                        : "min-h-[44px] text-sm font-medium",
                      active
                        ? "border border-gold-500/35 bg-gold-500/12 text-ink-50 shadow-[0_0_20px_rgba(245,185,53,0.12)]"
                        : "border border-transparent text-ink-300 hover:bg-space-700/60 hover:text-ink-50"
                    )}
                  >
                    {/* Active gold/cyan accent indicator bar */}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 bottom-2.5 left-0 w-1 rounded-r-full bg-gradient-to-b from-gold-400 to-cyan-400"
                      />
                    )}

                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center rounded-lg transition-colors duration-150",
                        isStudent ? "size-9" : "size-8",
                        active
                          ? "bg-gold-500/20 text-gold-400"
                          : "bg-space-700/60 text-cyan-400 group-hover:bg-cyan-400/15"
                      )}
                    >
                      {item.icon}
                    </span>

                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>

                    {item.badge !== undefined && (
                      <span
                        className={cn(
                          "inline-flex min-w-6 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                          active
                            ? "bg-gold-500 text-space-950"
                            : "bg-cyan-400/15 text-cyan-400"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {sidebarFooter && (
          <div className="border-t border-white/8 px-4 py-4">
            {sidebarFooter}
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header bar (< lg) */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-space-900/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link
            href={brandHref}
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
            aria-label="Ingenium Science Academy"
          >
            <BrandLogo variant="horizontal" size="sm" />
          </Link>
          {roleLabel && (
            <span className="inline-flex items-center rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-cyan-400 uppercase">
              {roleLabel}
            </span>
          )}
        </div>

        {announcement}

        {header && (
          <div className="border-b border-white/8 bg-space-900/40 px-4 py-4 sm:px-6 lg:px-8">
            {header}
          </div>
        )}

        <main
          className={cn(
            "flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8",
            isStudent && "text-[18px] leading-relaxed",
            !contained && "pb-24 lg:pb-8"
          )}
        >
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (< lg) with >=56px touch targets */}
        <nav
          aria-label="Mobile dashboard navigation"
          className={cn(
            "z-40 border-t border-white/10 bg-space-900/95 px-2 backdrop-blur-xl lg:hidden",
            contained
              ? "mt-auto w-full"
              : "fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)]"
          )}
        >
          <ul
            className="mx-auto grid max-w-lg items-stretch gap-1"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, mobileItems.length + (hasOverflowMenu ? 1 : 0))}, minmax(0, 1fr))`,
            }}
          >
            {mobileItems.map((item) => {
              const active = isItemActive(item);
              return (
                <li key={`mobile-${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                      active
                        ? "text-gold-400"
                        : "text-ink-300 hover:bg-white/5 hover:text-ink-50"
                    )}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gold-500 shadow-[0_0_12px_rgba(245,185,53,0.75)]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex size-7 items-center justify-center rounded-lg",
                        active && "bg-gold-500/15 text-gold-400"
                      )}
                    >
                      {item.icon}
                    </span>
                    <span
                      className={cn(
                        "max-w-full truncate font-medium",
                        isStudent ? "text-xs font-semibold" : "text-[11px]"
                      )}
                    >
                      {item.mobileLabel ?? item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
            {hasOverflowMenu && (
              <li>
                <button
                  type="button"
                  onClick={() => setMoreOpen(true)}
                  aria-expanded={moreOpen}
                  className={cn(
                    "relative flex min-h-[60px] w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                    isOverflowActive
                      ? "text-gold-400"
                      : "text-ink-300 hover:bg-white/5 hover:text-ink-50"
                  )}
                >
                  {isOverflowActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-gold-500 shadow-[0_0_12px_rgba(245,185,53,0.75)]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-lg",
                      isOverflowActive && "bg-gold-500/15 text-gold-400"
                    )}
                  >
                    <Menu className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="max-w-full truncate text-[11px] font-medium">
                    More
                  </span>
                </button>
              </li>
            )}
          </ul>
        </nav>

        {hasOverflowMenu && (
          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <SheetContent side="right" className="w-[300px] sm:w-[320px]">
              <SheetHeader>
                <SheetTitle>{roleLabel ?? "Menu"}</SheetTitle>
                <SheetDescription>
                  Navigate to any workspace section.
                </SheetDescription>
              </SheetHeader>
              <nav className="mt-4 flex flex-col gap-1.5 overflow-y-auto px-1">
                {items.map((item) => {
                  const active = isItemActive(item);
                  return (
                    <Link
                      key={`sheet-${item.href}-${item.label}`}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                        active
                          ? "border border-gold-500/35 bg-gold-500/12 text-ink-50"
                          : "border border-transparent text-ink-300 hover:bg-space-700/60 hover:text-ink-50"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
                          active
                            ? "bg-gold-500/20 text-gold-400"
                            : "bg-space-700/60 text-cyan-400"
                        )}
                      >
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            "inline-flex min-w-6 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                            active
                              ? "bg-gold-500 text-space-950"
                              : "bg-cyan-400/15 text-cyan-400"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
              {sidebarFooter && (
                <div className="mt-auto border-t border-white/10 pt-4">
                  {sidebarFooter}
                </div>
              )}
            </SheetContent>
          </Sheet>
        )}
      </div>
    </div>
  );
}
