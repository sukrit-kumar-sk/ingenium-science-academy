import Link from "next/link";
import { Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo, type BrandLogoVariant } from "./brand-logo";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterProps {
  /** Short academy tagline shown under the logo. */
  tagline?: string;
  /** Navigation link columns (pass custom items from config/DB when available). */
  columns?: FooterColumn[];
  /** Optional contact email address (omitted by default until configured). */
  contactEmail?: string;
  /** Optional contact page href when email is not yet configured. */
  contactHref?: string;
  /** Optional copyright line override. */
  copyright?: string;
  /** Logo lockup style in the brand column. */
  logoVariant?: Extract<BrandLogoVariant, "horizontal" | "stacked">;
  className?: string;
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Curriculum", href: "/curriculum" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Participate",
    links: [
      { label: "Register", href: "/register" },
      { label: "Log in", href: "/login" },
      { label: "Contact", href: "/contact" },
      { label: "Donate", href: "/donate" },
    ],
  },
];

/**
 * Deep space site footer (DESIGN.md §9.1):
 * Brand logo, tagline, nav columns, contact slot, and copyright.
 */
export function Footer({
  tagline = "Live virtual science camp inspiring curious minds across grades K–8.",
  columns = DEFAULT_COLUMNS,
  contactEmail,
  contactHref = "/contact",
  copyright = "© 2027 Ingenium Science Academy. All rights reserved.",
  logoVariant = "horizontal",
  className,
}: FooterProps) {
  return (
    <footer
      className={cn(
        "relative z-10 border-t border-white/10 bg-space-900/85 backdrop-blur-md",
        className
      )}
    >
      {/* Subtle luminous top accent hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent"
      />

      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Brand column */}
          <div className="flex flex-col items-start gap-4 md:col-span-5">
            <Link
              href="/"
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
              aria-label="Ingenium Science Academy home"
            >
              <BrandLogo variant={logoVariant} size="md" />
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-ink-300 sm:text-[15px]">
              {tagline}
            </p>

            <div className="mt-1 flex items-center gap-2.5 text-sm text-ink-300">
              <span
                aria-hidden="true"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-cyan-400/12 text-cyan-400"
              >
                <Mail className="size-4" strokeWidth={1.75} />
              </span>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex min-h-[32px] items-center transition-colors duration-150 hover:text-cyan-400 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  {contactEmail}
                </a>
              ) : (
                <Link
                  href={contactHref}
                  className="inline-flex min-h-[32px] items-center transition-colors duration-150 hover:text-cyan-400 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  Contact our team
                </Link>
              )}
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:col-span-7 md:justify-items-end">
            {columns.map((column) => (
              <nav
                key={column.title}
                aria-label={column.title}
                className="flex min-w-[130px] flex-col gap-3"
              >
                <h2 className="font-heading text-xs font-semibold tracking-[0.12em] text-cyan-400 uppercase">
                  {column.title}
                </h2>
                <ul className="flex flex-col gap-1">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-[32px] items-center py-1 text-sm text-ink-300 transition-colors duration-150 hover:text-ink-50 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/8 pt-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:text-sm">
          <p>{copyright}</p>
          <p className="text-ink-500">
            Built for curious young scientists everywhere.
          </p>
        </div>
      </div>
    </footer>
  );
}
