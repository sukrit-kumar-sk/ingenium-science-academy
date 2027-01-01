"use client";

import * as React from "react";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  FlaskConical,
  Home,
  Info,
  Layers,
  Loader2,
  Magnet,
  Minus,
  Orbit,
  Plus,
  RefreshCw,
  Rocket,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Telescope,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import {
  AnnouncementBanner,
  AuroraGlow,
  BlueprintGrid,
  DashboardShell,
  EmptyState,
  RevealGroup,
  RevealItem,
  Section,
  TiltCard,
  type DashboardNavItem,
  type DashboardShellVariant,
} from "@/components/layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AtomSpinner,
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  FeaturedCard,
  Field,
  GlassCard,
  Input,
  ProgressBar,
  ProgressRing,
  RadioCards,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  StatCard,
  StatusBadge,
  SubjectCard,
  SubjectPill,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  XpLevelBadge,
  toast,
} from "@/components/ui";
import { getXpLevel } from "@/lib/utils";

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 max-w-2xl space-y-2">
      <p className="type-eyebrow">{eyebrow}</p>
      <h2 className="type-h2 text-ink-50">{title}</h2>
      {description && <p className="type-body text-ink-300">{description}</p>}
    </div>
  );
}

const STUDENT_NAV: DashboardNavItem[] = [
  {
    label: "Home",
    href: "#layout-preview",
    icon: <Home className="size-5" />,
    active: true,
  },
  {
    label: "Homework",
    href: "#layout-preview",
    icon: <BookOpen className="size-5" />,
    badge: 2,
    active: false,
  },
  {
    label: "Badges",
    href: "#layout-preview",
    icon: <Award className="size-5" />,
    active: false,
  },
  {
    label: "Recordings",
    href: "#layout-preview",
    icon: <Video className="size-5" />,
    active: false,
  },
];

const PARENT_NAV: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "#layout-preview",
    icon: <Home className="size-4" />,
    active: true,
  },
  {
    label: "Learners",
    href: "#layout-preview",
    icon: <Users className="size-4" />,
    badge: 2,
    active: false,
  },
  {
    label: "Certificates",
    href: "#layout-preview",
    icon: <Award className="size-4" />,
    active: false,
  },
];

const STAFF_NAV: DashboardNavItem[] = [
  {
    label: "Overview",
    href: "#layout-preview",
    icon: <Compass className="size-4" />,
    active: true,
  },
  {
    label: "Registrations",
    href: "#layout-preview",
    icon: <ClipboardList className="size-4" />,
    badge: 8,
    active: false,
  },
  {
    label: "Schedule",
    href: "#layout-preview",
    icon: <Calendar className="size-4" />,
    active: false,
  },
  {
    label: "Settings",
    href: "#layout-preview",
    icon: <Settings className="size-4" />,
    active: false,
  },
];

export function StyleguideShowcase() {
  const [simulateLoading, setSimulateLoading] = React.useState(false);
  const [selectedTrack, setSelectedTrack] = React.useState("track-b");
  const [selectedTopic, setSelectedTopic] = React.useState("chemistry");
  const [consentChecked, setConsentChecked] = React.useState(true);
  const [updatesChecked, setUpdatesChecked] = React.useState(false);
  const [bannerKey, setBannerKey] = React.useState(0);
  const [bannerDismissed, setBannerDismissed] = React.useState(false);
  const [xp, setXp] = React.useState(340);
  const [revealKey, setRevealKey] = React.useState(0);
  const [shellVariant, setShellVariant] =
    React.useState<DashboardShellVariant>("student");

  const shellItems =
    shellVariant === "student"
      ? STUDENT_NAV
      : shellVariant === "parent"
        ? PARENT_NAV
        : STAFF_NAV;

  const shellRoleLabel =
    shellVariant === "student"
      ? "Student Mission Control"
      : shellVariant === "parent"
        ? "Parent Portal"
        : "Staff Console";

  return (
    <TooltipProvider delayDuration={180}>
      {/* 4. BUTTONS */}
      <Section
        id="buttons"
        spacing="compact"
        className="border-t border-white/8"
      >
        <SectionHeading
          eyebrow="04 · Buttons"
          title="Actions, Sizes & States"
          description="Gold primary CTAs carry space-950 text, hover lift, shine sweep, and gold glow. Student buttons scale to 56px height and 20px text."
        />

        <GlassCard className="space-y-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                Variants
              </h3>
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<Loader2 className="size-4" />}
                onClick={() => setSimulateLoading((prev) => !prev)}
              >
                {simulateLoading ? "Stop loading preview" : "Preview loading"}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                loading={simulateLoading}
                leadingIcon={<Rocket className="size-4" />}
              >
                Primary CTA
              </Button>
              <Button
                variant="secondary"
                loading={simulateLoading}
                leadingIcon={<BookOpen className="size-4" />}
              >
                Secondary Outline
              </Button>
              <Button variant="ghost" loading={simulateLoading}>
                Ghost Action
              </Button>
              <Button
                variant="danger"
                loading={simulateLoading}
                leadingIcon={<Trash2 className="size-4" />}
              >
                Danger Action
              </Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/[0.08] pt-6">
            <h3 className="font-heading text-base font-semibold text-ink-50">
              Sizes & Icon Buttons
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="sm">
                Small (40px)
              </Button>
              <Button variant="primary" size="md">
                Default (48px)
              </Button>
              <Button variant="primary" size="lg">
                Large (52px)
              </Button>
              <Button
                variant="primary"
                size="student"
                leadingIcon={<Sparkles className="size-5" />}
              >
                Student CTA (56px)
              </Button>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Open lab settings"
              >
                <SlidersHorizontal className="size-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="View notifications"
              >
                <Bell className="size-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/[0.08] pt-6">
            <h3 className="font-heading text-base font-semibold text-ink-50">
              Built-In Loading State (Keeps Label)
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" loading>
                Submitting Mission…
              </Button>
              <Button variant="secondary" loading>
                Checking Username…
              </Button>
            </div>
          </div>
        </GlassCard>
      </Section>

      {/* 5. FORM CONTROLS */}
      <Section id="forms" spacing="compact" className="border-t border-white/8">
        <SectionHeading
          eyebrow="05 · Form Controls"
          title="Inputs, Validation & Selectable Cards"
          description="48px inputs on space-800 surfaces with labels strictly above inputs, cyan focus glow, and accessible error states."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GlassCard className="space-y-5">
            <Field
              id="sg-input-default"
              label="Explorer Display Name"
              required
              hint="Shown inside the dashboard greeting — never published publicly."
            >
              <Input
                id="sg-input-default"
                placeholder="e.g. AstroNova42"
                defaultValue="CosmicExplorer"
              />
            </Field>

            <Field
              id="sg-input-error"
              label="Sample Validated Input"
              error="That passphrase needs at least 8 characters. Try adding a favorite planet!"
            >
              <Input
                id="sg-input-error"
                error
                defaultValue="mars"
                aria-invalid="true"
                aria-describedby="sg-input-error-error"
              />
            </Field>

            <Field
              id="sg-input-disabled"
              label="Read-Only Field"
              hint="Disabled state uses muted ink-500 text and reduced opacity."
            >
              <Input
                id="sg-input-disabled"
                disabled
                defaultValue="Assigned automatically by system"
              />
            </Field>
          </GlassCard>

          <GlassCard className="space-y-5">
            <Field
              id="sg-select-topic"
              label="Favorite Science Area"
              hint="Radix Select with frosted glass popover and keyboard navigation."
            >
              <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                <SelectTrigger id="sg-select-topic">
                  <SelectValue placeholder="Choose a science field" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="biology">Life & Bio Systems</SelectItem>
                  <SelectItem value="chemistry">
                    Reactions & Materials
                  </SelectItem>
                  <SelectItem value="physics">Forces & Robotics</SelectItem>
                  <SelectItem value="earth">Earth & Climate</SelectItem>
                  <SelectItem value="astronomy">Space Exploration</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field
              id="sg-textarea"
              label="Curiosity Note"
              hint="Multi-line response area styled for homework answers and contact forms."
            >
              <Textarea
                id="sg-textarea"
                placeholder="Share a science question you want to explore..."
                defaultValue="How do space telescopes capture light from distant galaxies?"
              />
            </Field>

            <div className="space-y-2 border-t border-white/[0.08] pt-4">
              <Checkbox
                id="sg-checkbox-consent"
                checked={consentChecked}
                onCheckedChange={(checked) =>
                  setConsentChecked(checked === true)
                }
                label="Required consent acknowledgment"
                description="Large 44px+ hit area with gold check indicator when selected."
              />
              <Checkbox
                id="sg-checkbox-optional"
                checked={updatesChecked}
                onCheckedChange={(checked) =>
                  setUpdatesChecked(checked === true)
                }
                label="Optional preference toggle"
                description="Demonstrates unchecked focus and hover states."
              />
            </div>
          </GlassCard>
        </div>

        {/* RadioCards */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="type-h3 text-ink-50">
                RadioCards (Division-Style Picker)
              </h3>
              <p className="text-sm text-ink-300">
                Use arrow keys or click to select. Active card highlights with
                gold border, glow, and checkmark orb.
              </p>
            </div>
            <StatusBadge variant="gold">Selected: {selectedTrack}</StatusBadge>
          </div>

          <RadioCards
            name="sample-track"
            label="Choose a sample cohort track"
            value={selectedTrack}
            onValueChange={setSelectedTrack}
            columns={3}
            options={[
              {
                value: "track-a",
                title: "Cohort Track A",
                subtitle: "Recommended: Early Explorers",
                description:
                  "Sample selectable card showing icon tile, recommendation copy, and capacity bar.",
                icon: <Sparkles className="size-6" />,
                meta: (
                  <ProgressBar
                    value={18}
                    max={25}
                    label="Sample capacity"
                    valueLabel="7 left"
                    tone="cyan"
                    size="sm"
                  />
                ),
              },
              {
                value: "track-b",
                title: "Cohort Track B",
                subtitle: "Recommended: Junior Builders",
                description:
                  "Selected state displays the gold border, subtle gold halo, and filled check badge.",
                icon: <FlaskConical className="size-6" />,
                meta: (
                  <ProgressBar
                    value={21}
                    max={25}
                    label="Sample capacity"
                    valueLabel="4 left"
                    tone="gold"
                    size="sm"
                  />
                ),
              },
              {
                value: "track-c",
                title: "Cohort Track C",
                subtitle: "Recommended: Mission Specialists",
                description:
                  "High-occupancy state switches progress tone cleanly to warning or danger.",
                icon: <Telescope className="size-6" />,
                meta: (
                  <ProgressBar
                    value={25}
                    max={25}
                    label="Sample capacity"
                    valueLabel="Waitlist"
                    tone="warning"
                    size="sm"
                  />
                ),
              },
            ]}
          />
        </div>
      </Section>

      {/* 6. CARDS & TILT */}
      <Section id="cards" spacing="compact" className="border-t border-white/8">
        <SectionHeading
          eyebrow="06 · Cards & Surfaces"
          title="Standard, Glass, Featured, Subject, Stat & Tilt Cards"
          description="Rounded-2xl surfaces with subtle glow instead of heavy drop shadows."
        />

        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card interactive>
              <CardHeader>
                <CardTitle>Standard Card</CardTitle>
                <CardDescription>
                  `space-700/60` glass blur with cyan hover glow.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-ink-300">
                Hover this card to preview the 30% cyan border and subtle
                `glow-cyan` elevation.
              </CardContent>
              <CardFooter>
                <Button variant="secondary" size="sm">
                  Inspect
                </Button>
              </CardFooter>
            </Card>

            <GlassCard interactive>
              <CardHeader>
                <CardTitle>GlassCard</CardTitle>
                <CardDescription>
                  Frosted `.glass-panel` surface over starfield.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-ink-300">
                Ideal for floating modals, registration steps, and hero detail
                panels.
              </CardContent>
              <CardFooter>
                <StatusBadge variant="info">backdrop-blur-16</StatusBadge>
              </CardFooter>
            </GlassCard>

            <FeaturedCard>
              <CardHeader>
                <StatusBadge variant="gold" className="mb-1 w-fit">
                  Featured Panel
                </StatusBadge>
                <CardTitle>FeaturedCard</CardTitle>
                <CardDescription>
                  1px gradient glass border + subtle inner aurora glow.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-ink-300">
                Highlights the primary focus card such as Today&apos;s Session
                or final CTA band.
              </CardContent>
            </FeaturedCard>
          </div>

          {/* SubjectCard + TiltCard */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <TiltCard>
              <SubjectCard
                accentColor="#C084FC"
                dayLabel="Sample Day A"
                title="Matter & Reactions"
                description="4px subject accent top edge, tinted Lucide icon tile, and tilt-on-hover sheen."
                icon={<FlaskConical className="size-6" />}
                teacher={
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" goldRing>
                      <AvatarFallback>T1</AvatarFallback>
                    </Avatar>
                    <div className="text-xs">
                      <div className="font-semibold text-ink-50">
                        Instructor Slot
                      </div>
                      <div className="text-ink-300">Loaded from database</div>
                    </div>
                  </div>
                }
              />
            </TiltCard>

            <TiltCard>
              <SubjectCard
                accentColor="#38D6F5"
                dayLabel="Sample Day B"
                title="Forces & Motion"
                description="Interactive 6° tilt card disables automatically on touch screens and reduced motion."
                icon={<Magnet className="size-6" />}
                teacher={
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" goldRing>
                      <AvatarFallback>T2</AvatarFallback>
                    </Avatar>
                    <div className="text-xs">
                      <div className="font-semibold text-ink-50">
                        Instructor Slot
                      </div>
                      <div className="text-ink-300">Loaded from database</div>
                    </div>
                  </div>
                }
              />
            </TiltCard>

            <TiltCard>
              <SubjectCard
                accentColor="#818CF8"
                dayLabel="Sample Day C"
                title="Deep Space Systems"
                description="Subject accent tokens are configurable per module inside the Staff dashboard."
                icon={<Orbit className="size-6" />}
                teacher={
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" goldRing>
                      <AvatarFallback>T3</AvatarFallback>
                    </Avatar>
                    <div className="text-xs">
                      <div className="font-semibold text-ink-50">
                        Instructor Slot
                      </div>
                      <div className="text-ink-300">Loaded from database</div>
                    </div>
                  </div>
                }
              />
            </TiltCard>
          </div>

          {/* StatCards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Sample Metric A"
              value="61 / 75"
              subtext="81% capacity filled"
              accent="gold"
              icon={<Users className="size-5" />}
            />
            <StatCard
              label="Pending Review"
              value={8}
              subtext="Awaiting staff approval"
              accent="warning"
              icon={<ClipboardList className="size-5" />}
            />
            <StatCard
              label="Active Modules"
              value={10}
              subtext="Database-driven records"
              accent="cyan"
              icon={<Layers className="size-5" />}
            />
            <StatCard
              label="Completion Rate"
              value="94%"
              subtext="Sample attendance readout"
              accent="success"
              icon={<CheckCircle2 className="size-5" />}
            />
          </div>
        </div>
      </Section>

      {/* 7. FEEDBACK & STATUS */}
      <Section
        id="feedback"
        spacing="compact"
        className="border-t border-white/8"
      >
        <SectionHeading
          eyebrow="07 · Feedback & Status"
          title="Pills, Toasts, Announcements, Loaders & Empty States"
          description="Clear status cues with tinted 15% backgrounds, glass toasts, skeleton shimmers, and friendly space-themed empty states."
        />

        <div className="space-y-6">
          {/* Status Pills & Toasts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="space-y-4">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                StatusBadge / Pill Variants
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge variant="pending" dot>
                  Pending
                </StatusBadge>
                <StatusBadge variant="approved" dot>
                  Approved
                </StatusBadge>
                <StatusBadge variant="waitlist" dot>
                  Waitlist
                </StatusBadge>
                <StatusBadge variant="rejected" dot>
                  Rejected
                </StatusBadge>
                <StatusBadge variant="info">Info Notice</StatusBadge>
                <StatusBadge variant="gold">Gold Earned</StatusBadge>
                <StatusBadge variant="neutral">Neutral</StatusBadge>
                <StatusBadge variant="live">Live Now</StatusBadge>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 border-t border-white/[0.08] pt-4">
                <SubjectPill accentColor="#34D399">Bio Accent</SubjectPill>
                <SubjectPill accentColor="#C084FC">Chem Accent</SubjectPill>
                <SubjectPill accentColor="#38D6F5">Physics Accent</SubjectPill>
                <SubjectPill accentColor="#F59E0B">Earth Accent</SubjectPill>
                <SubjectPill accentColor="#818CF8">Astro Accent</SubjectPill>
              </div>
            </GlassCard>

            <GlassCard className="space-y-4">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                Interactive Glass Toasts (4s Auto-Dismiss)
              </h3>
              <p className="text-sm text-ink-300">
                Trigger Sonner toasts styled to match the frosted glass system.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    toast.success("Badge unlocked!", {
                      description:
                        "You earned a sample Explorer achievement (+50 XP).",
                    })
                  }
                >
                  Success Toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    toast.info("Mission reminder", {
                      description:
                        "Times automatically adapt to your local time zone.",
                    })
                  }
                >
                  Info Toast
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    toast.warning("Almost full", {
                      description:
                        "Only a few seats remain in this sample cohort.",
                    })
                  }
                >
                  Warning Toast
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    toast.error("Upload too large", {
                      description:
                        "Please choose an image or PDF smaller than 5 MB.",
                    })
                  }
                >
                  Error Toast
                </Button>
              </div>
            </GlassCard>
          </div>

          {/* Announcement Banner */}
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-base font-semibold text-ink-50">
                  AnnouncementBanner
                </h3>
                <p className="text-sm text-ink-300">
                  Dismissible gold-accent banner shown beneath the navbar or
                  inside dashboards.
                </p>
              </div>
              {bannerDismissed && (
                <Button
                  variant="secondary"
                  size="sm"
                  leadingIcon={<RefreshCw className="size-4" />}
                  onClick={() => {
                    setBannerKey((k) => k + 1);
                    setBannerDismissed(false);
                  }}
                >
                  Restore Banner
                </Button>
              )}
            </div>

            <div className="overflow-hidden rounded-xl">
              <AnnouncementBanner
                key={bannerKey}
                label="Mission Update"
                message="Sample announcement banner with gold left border, megaphone badge, optional action link, and accessible dismiss control."
                action={{ label: "Jump to top", href: "#top" }}
                onDismiss={() => setBannerDismissed(true)}
              />
            </div>
          </GlassCard>

          {/* Skeletons & AtomSpinner */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="space-y-4">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                Skeleton Loaders (`space-700` Shimmer)
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Skeleton className="size-12 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3.5 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-24 w-full rounded-2xl" />
                <div className="grid grid-cols-3 gap-3">
                  <Skeleton className="h-9 rounded-xl" />
                  <Skeleton className="h-9 rounded-xl" />
                  <Skeleton className="h-9 rounded-xl" />
                </div>
              </div>
            </GlassCard>

            <GlassCard className="flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-heading text-base font-semibold text-ink-50">
                  AtomSpinner (All Sizes)
                </h3>
                <p className="mt-1 text-sm text-ink-300">
                  Animated SVG atom mark for full-page loads and button loading
                  states. Freezes cleanly under reduced motion.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-around gap-6 rounded-xl border border-white/[0.06] bg-space-950/60 p-6">
                <div className="flex flex-col items-center gap-2">
                  <AtomSpinner size="xs" decorative />
                  <span className="font-mono text-xs text-ink-300">xs</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <AtomSpinner size="sm" decorative />
                  <span className="font-mono text-xs text-ink-300">sm</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <AtomSpinner size="md" decorative />
                  <span className="font-mono text-xs text-ink-300">md</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <AtomSpinner size="lg" decorative />
                  <span className="font-mono text-xs text-ink-300">lg</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <AtomSpinner size="xl" decorative />
                  <span className="font-mono text-xs text-ink-300">xl</span>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* EmptyState */}
          <EmptyState
            title="No missions queued yet!"
            description="Your next science briefing will appear right here as soon as your instructor publishes it."
            action={
              <>
                <Button variant="primary" size="sm">
                  Explore Modules
                </Button>
                <Button variant="secondary" size="sm">
                  Refresh Feed
                </Button>
              </>
            }
          />
        </div>
      </Section>

      {/* 8. INTERACTIVE PRIMITIVES */}
      <Section
        id="primitives"
        spacing="compact"
        className="border-t border-white/8"
      >
        <SectionHeading
          eyebrow="08 · Interactive Primitives"
          title="Tabs, Accordion, Dialog, Sheet, Tooltip, Avatar & Progress"
          description="Accessible Radix UI primitives restyled with frosted glass surfaces, cyan focus rings, and spring progress motion."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Tabs */}
          <GlassCard className="space-y-4">
            <h3 className="font-heading text-base font-semibold text-ink-50">
              Tabs
            </h3>
            <Tabs defaultValue="discover">
              <TabsList className="flex-wrap">
                <TabsTrigger value="discover">Phase A</TabsTrigger>
                <TabsTrigger value="apply">Phase B</TabsTrigger>
                <TabsTrigger value="badges">Achievements</TabsTrigger>
              </TabsList>
              <TabsContent value="discover">
                <div className="rounded-xl border border-white/[0.08] bg-space-900/60 p-4 text-sm text-ink-300">
                  Tab panel A demonstrates pill-style active gold styling with
                  keyboard arrow navigation and crisp contrast.
                </div>
              </TabsContent>
              <TabsContent value="apply">
                <div className="rounded-xl border border-white/[0.08] bg-space-900/60 p-4 text-sm text-ink-300">
                  Tab panel B switches content smoothly with full ARIA `tablist`
                  / `tabpanel` semantics.
                </div>
              </TabsContent>
              <TabsContent value="badges">
                <div className="rounded-xl border border-white/[0.08] bg-space-900/60 p-4 text-sm text-ink-300">
                  Tab panel C previews secondary views like learner badges or
                  certificate downloads.
                </div>
              </TabsContent>
            </Tabs>
          </GlassCard>

          {/* Dialog, Sheet, Tooltip, Avatar */}
          <GlassCard className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                Dialog, Slide-Over Sheet & Tooltip
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="primary" size="sm">
                      Open Dialog
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm Sample Action</DialogTitle>
                      <DialogDescription>
                        Modal dialogs use frosted glass over a dimmed backdrop,
                        trap focus, and close cleanly on Escape.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl border border-white/[0.08] bg-space-900/70 p-4 text-sm text-ink-300">
                      Destructive or confirmation actions always clarify their
                      effect before proceeding.
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="ghost" size="sm">
                          Cancel
                        </Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button variant="primary" size="sm">
                          Confirm
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="secondary" size="sm">
                      Open Slide-Over Sheet
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right">
                    <SheetHeader>
                      <SheetTitle>Staff Editor Drawer</SheetTitle>
                      <SheetDescription>
                        Slide-over panels from the right power Staff module,
                        session, and registration detail drawers.
                      </SheetDescription>
                    </SheetHeader>
                    <div className="my-6 space-y-4">
                      <Field id="sg-sheet-title" label="Sample Record Title">
                        <Input
                          id="sg-sheet-title"
                          defaultValue="Editable Module Record"
                        />
                      </Field>
                      <Field id="sg-sheet-notes" label="Notes">
                        <Textarea
                          id="sg-sheet-notes"
                          defaultValue="Changes save directly to Supabase without touching code."
                        />
                      </Field>
                    </div>
                    <SheetFooter>
                      <SheetClose asChild>
                        <Button variant="ghost" size="sm">
                          Close
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button variant="primary" size="sm">
                          Save Draft
                        </Button>
                      </SheetClose>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="More info about tooltips"
                    >
                      <Info className="size-5 text-cyan-400" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Hover or focus for concise helper context
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <div className="space-y-3 border-t border-white/[0.08] pt-5">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                Avatars (Standard & Gold Ring)
              </h3>
              <div className="flex flex-wrap items-center gap-4">
                <Avatar size="sm">
                  <AvatarFallback>SM</AvatarFallback>
                </Avatar>
                <Avatar size="md">
                  <AvatarFallback>MD</AvatarFallback>
                </Avatar>
                <Avatar size="md" goldRing>
                  <AvatarFallback>GR</AvatarFallback>
                </Avatar>
                <Avatar size="lg" goldRing>
                  <AvatarFallback>LG</AvatarFallback>
                </Avatar>
                <Avatar size="xl" goldRing>
                  <AvatarFallback>XL</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </GlassCard>

          {/* Accordion */}
          <GlassCard className="space-y-4">
            <h3 className="font-heading text-base font-semibold text-ink-50">
              Accordion (FAQ Pattern)
            </h3>
            <Accordion type="single" collapsible defaultValue="item-1">
              <AccordionItem value="item-1">
                <AccordionTrigger>
                  How does the design system handle reduced motion?
                </AccordionTrigger>
                <AccordionContent>
                  Both CSS media queries and Framer Motion&apos;s{" "}
                  <code>useReducedMotion()</code> hook disable starfield drift,
                  card tilt, shimmer sweeps, and spring motion while preserving
                  instant state changes.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>
                  Why are labels always placed above inputs?
                </AccordionTrigger>
                <AccordionContent>
                  Keeping labels visible above fields ensures accessibility for
                  parents and young learners alike, preventing context loss once
                  typing begins.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>
                  Where do camp schedules, teachers, and links live?
                </AccordionTrigger>
                <AccordionContent>
                  Every camp-specific setting is stored in Supabase tables and
                  managed through the Staff dashboard — never hard-coded into UI
                  components.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </GlassCard>

          {/* ProgressBar & ProgressRing */}
          <GlassCard className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-heading text-base font-semibold text-ink-50">
                ProgressBar
              </h3>
              <ProgressBar
                value={80}
                label="Gold Shine (Primary)"
                valueLabel="8 / 10"
                tone="gold"
              />
              <ProgressBar
                value={65}
                label="Electric Cyan"
                valueLabel="65%"
                tone="cyan"
              />
              <ProgressBar
                value={100}
                label="Success Complete"
                valueLabel="100%"
                tone="success"
                size="sm"
              />
            </div>

            <div className="flex flex-col items-center gap-5 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <ProgressRing
                value={xp}
                max={900}
                size={140}
                strokeWidth={11}
                label="Explorer XP progress"
                valueLabel={`${xp} XP`}
                sublabel={getXpLevel(xp).name}
              />

              <div className="flex-1 space-y-3 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <h4 className="font-heading text-base font-semibold text-ink-50">
                    Interactive ProgressRing
                  </h4>
                  <XpLevelBadge xp={xp} size="sm" />
                </div>
                <p className="text-sm text-ink-300">
                  Cyan-to-gold gradient arc animating smoothly across XP levels.
                </p>
                <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Minus className="size-4" />}
                    onClick={() => setXp((v) => Math.max(0, v - 100))}
                    aria-label="Decrease sample XP by 100"
                  >
                    -100 XP
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    leadingIcon={<Plus className="size-4" />}
                    onClick={() => setXp((v) => Math.min(900, v + 100))}
                    aria-label="Increase sample XP by 100"
                  >
                    +100 XP
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setXp(340)}
                    aria-label="Reset sample XP"
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </Section>

      {/* 9. EFFECTS & LAYOUT PREVIEW */}
      <Section
        id="layout-preview"
        spacing="compact"
        className="border-t border-white/8"
      >
        <SectionHeading
          eyebrow="09 · Effects & Layout Shell"
          title="Atmospheric Backdrops, Scroll Reveal & DashboardShell"
          description="Blueprint grid, aurora glow, staggered Framer Motion reveals, and the responsive desktop sidebar + mobile bottom tab bar."
        />

        <div className="space-y-8">
          {/* Backdrop previews */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="relative flex min-h-48 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-space-950 p-6">
              <BlueprintGrid />
              <div className="relative z-10 space-y-2">
                <StatusBadge variant="info">BlueprintGrid</StatusBadge>
                <h3 className="type-h3 text-ink-50">Lab Blueprint Surface</h3>
                <p className="text-sm text-ink-300">
                  Subtle 48px cyan grid (`rgba(56,214,245,.05)`) with a soft
                  radial edge mask for Curriculum and Staff bands.
                </p>
              </div>
            </div>

            <div className="relative flex min-h-48 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-space-950 p-6">
              <AuroraGlow variant="hero" showGold />
              <div className="relative z-10 space-y-2">
                <StatusBadge variant="gold">AuroraGlow</StatusBadge>
                <h3 className="type-h3 text-ink-50">Atmospheric Aurora</h3>
                <p className="text-sm text-ink-300">
                  Pointer-none blurred violet, cyan, and warm gold blobs layered
                  cleanly behind hero and CTA sections.
                </p>
              </div>
            </div>
          </div>

          {/* Reveal demo */}
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-base font-semibold text-ink-50">
                  RevealGroup & RevealItem (80ms Stagger)
                </h3>
                <p className="text-sm text-ink-300">
                  24px fade-up over 500ms; renders immediately when{" "}
                  <code>prefers-reduced-motion: reduce</code> is active.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<RefreshCw className="size-4" />}
                onClick={() => setRevealKey((k) => k + 1)}
              >
                Replay Reveal
              </Button>
            </div>

            <RevealGroup
              key={revealKey}
              className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              {[
                {
                  step: "01",
                  title: "Fade Up 24px",
                  note: "cubic-bezier(.2,.8,.2,1)",
                },
                {
                  step: "02",
                  title: "80ms Stagger",
                  note: "Rhythmic card entrance",
                },
                {
                  step: "03",
                  title: "Once Only",
                  note: "Never replays on scroll back",
                },
              ].map((item) => (
                <RevealItem key={item.step}>
                  <div className="rounded-xl border border-white/[0.08] bg-space-900/75 p-4">
                    <span className="font-heading text-xs font-bold tracking-wider text-gold-400">
                      STEP {item.step}
                    </span>
                    <div className="mt-1 font-heading text-base font-semibold text-ink-50">
                      {item.title}
                    </div>
                    <p className="mt-1 text-xs text-ink-300">{item.note}</p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </GlassCard>

          {/* DashboardShell Contained Preview */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="type-h3 text-ink-50">
                  DashboardShell Preview (Desktop Sidebar / Mobile Tab Bar)
                </h3>
                <p className="text-sm text-ink-300">
                  Switch roles to compare student kid-first sizing (≥18px text,
                  ≥56px touch targets) against parent and staff density.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["student", "parent", "staff"] as const).map((mode) => (
                  <Button
                    key={mode}
                    variant={shellVariant === mode ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setShellVariant(mode)}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)} Mode
                  </Button>
                ))}
              </div>
            </div>

            <DashboardShell
              contained
              variant={shellVariant}
              roleLabel={shellRoleLabel}
              items={shellItems}
              brandHref="/dev/styleguide"
              header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="type-eyebrow">Contained Preview</p>
                    <h4 className="font-heading text-xl font-semibold text-ink-50">
                      {shellRoleLabel}
                    </h4>
                  </div>
                  <StatusBadge
                    variant={shellVariant === "student" ? "gold" : "info"}
                  >
                    {shellVariant === "student"
                      ? "≥18px · ≥56px targets"
                      : "Standard density"}
                  </StatusBadge>
                </div>
              }
              sidebarFooter={
                <div className="flex items-center gap-3">
                  <Avatar size="sm" goldRing={shellVariant === "student"}>
                    <AvatarFallback>
                      {shellVariant.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 text-xs">
                    <div className="truncate font-semibold text-ink-50">
                      Preview User
                    </div>
                    <div className="truncate text-ink-300">
                      {shellVariant} role
                    </div>
                  </div>
                </div>
              }
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FeaturedCard className="p-5 sm:p-6">
                  <p className="type-eyebrow">Active Focus Card</p>
                  <h5 className="mt-2 font-heading text-xl font-semibold text-ink-50">
                    {shellVariant === "student"
                      ? "Ready for Today's Mission?"
                      : shellVariant === "parent"
                        ? "Family Overview Panel"
                        : "Operations Summary"}
                  </h5>
                  <p className="mt-2 text-ink-300">
                    {shellVariant === "student"
                      ? "Big friendly text and oversized primary controls make the main action effortless to spot."
                      : "Clean cards, status badges, and generous padding keep details calm and scannable."}
                  </p>
                  <div className="mt-4">
                    <Button
                      variant="primary"
                      size={shellVariant === "student" ? "student" : "md"}
                      leadingIcon={<Rocket className="size-5" />}
                    >
                      {shellVariant === "student"
                        ? "Primary Big Button"
                        : "Primary Action"}
                    </Button>
                  </div>
                </FeaturedCard>

                <Card className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h5 className="font-heading text-lg font-semibold text-ink-50">
                      Responsive Shell Ergonomics
                    </h5>
                    <p className="text-sm text-ink-300">
                      On viewports ≥1024px, navigation docks as a 240px{" "}
                      <code>space-800</code> sidebar. Below 1024px, it morphs
                      into a compact top header + ≥60px bottom tab bar.
                    </p>
                  </div>
                  <ProgressBar
                    value={75}
                    label="Sample mission progress"
                    valueLabel="75%"
                    tone="gold"
                  />
                </Card>
              </div>
            </DashboardShell>
          </div>
        </div>
      </Section>
    </TooltipProvider>
  );
}
