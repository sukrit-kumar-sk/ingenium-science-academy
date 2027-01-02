import type { LucideIcon } from "lucide-react";
import { Award, CalendarCheck, Home } from "lucide-react";

export interface StudentNavDefinition {
  key: "home" | "attendance" | "certificate";
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

/**
 * Simplified kid-first 3-item navigation for Student Mission Control:
 * Home (Today & Google Classroom), Attendance, and Certificate.
 * Homework, quizzes, materials, and recordings live on Google Classroom.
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
    key: "attendance",
    label: "Attendance",
    href: "/student#attendance",
    icon: CalendarCheck,
    exact: true,
  },
  {
    key: "certificate",
    label: "Certificate",
    href: "/student/badges",
    icon: Award,
  },
] as const;
