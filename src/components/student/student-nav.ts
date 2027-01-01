import type { LucideIcon } from "lucide-react";
import { Award, BookOpen, Home, Video } from "lucide-react";

export interface StudentNavDefinition {
  key: "home" | "homework" | "badges" | "recordings";
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

/**
 * Kid-first 4-item navigation for Student Mission Control (DESIGN.md §8 & §9.7).
 * Fits cleanly in both the 240px desktop sidebar and the 375px mobile bottom tab bar.
 */
export const STUDENT_NAV_DEFINITIONS: readonly StudentNavDefinition[] = [
  {
    key: "home",
    label: "Home",
    href: "/student",
    icon: Home,
    exact: true,
  },
  {
    key: "homework",
    label: "Homework",
    href: "/student/homework",
    icon: BookOpen,
  },
  {
    key: "badges",
    label: "Badges",
    href: "/student/badges",
    icon: Award,
  },
  {
    key: "recordings",
    label: "Recordings",
    href: "/student/recordings",
    icon: Video,
  },
] as const;
