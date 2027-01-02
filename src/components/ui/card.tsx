import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-space-700/60 p-6 backdrop-blur-md transition-all duration-200",
        interactive && "hover:border-cyan-400/30 hover:shadow-glow-cyan",
        className
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

const GlassCard = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="glass-card"
      className={cn(
        "rounded-2xl p-6 glass-panel transition-all duration-200",
        interactive && "hover:border-cyan-400/30 hover:shadow-glow-cyan",
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = "GlassCard";

export interface FeaturedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  /** Optional full-bleed background layer rendered edge-to-edge behind card padding. */
  backdrop?: React.ReactNode;
}

/**
 * Featured card per DESIGN.md §8: 1px cyan->violet->gold gradient glass border
 * with subtle aurora glow behind.
 */
const FeaturedCard = React.forwardRef<HTMLDivElement, FeaturedCardProps>(
  ({ className, glow = true, backdrop, children, style, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="featured-card"
      className={cn(
        "relative overflow-hidden rounded-3xl border border-transparent bg-space-800/70 p-6 backdrop-blur-xl sm:p-8",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(rgba(15, 25, 63, 0.85), rgba(15, 25, 63, 0.85)), linear-gradient(135deg, rgba(56,214,245,0.5), rgba(124,92,255,0.25), rgba(245,185,53,0.45))",
        backgroundOrigin: "padding-box, border-box",
        backgroundClip: "padding-box, border-box",
        ...style,
      }}
      {...props}
    >
      {backdrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          {backdrop}
        </div>
      )}
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-12 z-0 opacity-60"
        >
          <div className="absolute top-0 left-0 size-56 rounded-full bg-violet-500/20 blur-3xl" />
          <div className="absolute right-0 bottom-0 size-56 rounded-full bg-cyan-400/15 blur-3xl" />
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  )
);
FeaturedCard.displayName = "FeaturedCard";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-header"
    className={cn("flex flex-col gap-1.5", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    data-slot="card-title"
    className={cn("type-h3 text-ink-50", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="card-description"
    className={cn("text-sm leading-relaxed text-ink-300", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-content"
    className={cn("mt-4", className)}
    {...props}
  />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card-footer"
    className={cn("mt-6 flex items-center gap-3", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export interface SubjectCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accentColor?: string;
  dayLabel?: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  teacher?: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Subject card per DESIGN.md §8: 4px accent top edge, colored icon tile
 * (15% opacity tint), day pill, title, and optional teacher/footer slots.
 */
const SubjectCard = React.forwardRef<HTMLDivElement, SubjectCardProps>(
  (
    {
      accentColor = "#38D6F5",
      dayLabel,
      title,
      description,
      icon,
      teacher,
      footer,
      className,
      children,
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      data-slot="subject-card"
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-space-700/60 backdrop-blur-md transition-all duration-200 hover:border-cyan-400/30 hover:shadow-glow-cyan",
        className
      )}
      {...props}
    >
      {/* 4px accent top edge */}
      <div
        aria-hidden="true"
        className="h-1 w-full shrink-0"
        style={{ backgroundColor: accentColor }}
      />

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-3">
          {icon ? (
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
                color: accentColor,
              }}
            >
              {icon}
            </div>
          ) : (
            <span />
          )}

          {dayLabel && (
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide"
              style={{
                backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
                color: accentColor,
              }}
            >
              {dayLabel}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <h3 className="font-heading text-xl font-semibold text-ink-50">
            {title}
          </h3>
          {description && (
            <p className="text-sm leading-relaxed text-ink-300">
              {description}
            </p>
          )}
        </div>

        {children}

        {(teacher || footer) && (
          <div className="mt-auto flex flex-col gap-3 border-t border-white/[0.08] pt-4">
            {teacher}
            {footer}
          </div>
        )}
      </div>
    </div>
  )
);
SubjectCard.displayName = "SubjectCard";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  accent?: "gold" | "cyan" | "success" | "warning";
}

const statAccentClasses: Record<
  NonNullable<StatCardProps["accent"]>,
  string
> = {
  gold: "bg-gold-500/15 text-gold-400",
  cyan: "bg-cyan-400/15 text-cyan-400",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
};

/**
 * Stat card per DESIGN.md §8: Space Grotesk 36px tabular figure, label,
 * and optional trend/subtext.
 */
const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  (
    { label, value, subtext, icon, accent = "cyan", className, ...props },
    ref
  ) => (
    <div
      ref={ref}
      data-slot="stat-card"
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-space-700/60 p-6 backdrop-blur-md",
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-ink-300">{label}</span>
        {icon && (
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              statAccentClasses[accent]
            )}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="type-num text-4xl text-ink-50">{value}</div>

      {subtext && <p className="text-sm text-ink-300">{subtext}</p>}
    </div>
  )
);
StatCard.displayName = "StatCard";

export {
  Card,
  GlassCard,
  FeaturedCard,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  SubjectCard,
  StatCard,
};
