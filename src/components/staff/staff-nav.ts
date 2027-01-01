import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquareHeart,
  Settings,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";

export interface StaffNavDefinition {
  key:
    | "overview"
    | "registrations"
    | "schedule"
    | "sessions"
    | "homework"
    | "attendance"
    | "teachers"
    | "announcements"
    | "messages"
    | "staff"
    | "settings"
    | "feedback";
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

/**
 * Complete 12-route Staff Console navigation definition (DESIGN.md §9.10 & J8/J11/J12).
 */
export const STAFF_NAV_DEFINITIONS: readonly StaffNavDefinition[] = [
  {
    key: "overview",
    label: "Overview",
    href: "/staff",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    key: "registrations",
    label: "Registrations",
    href: "/staff/registrations",
    icon: Users,
  },
  {
    key: "schedule",
    label: "Schedule",
    href: "/staff/schedule",
    icon: CalendarDays,
  },
  {
    key: "sessions",
    label: "Sessions",
    href: "/staff/sessions",
    icon: Video,
  },
  {
    key: "homework",
    label: "Homework",
    href: "/staff/homework",
    icon: BookOpen,
  },
  {
    key: "attendance",
    label: "Attendance",
    href: "/staff/attendance",
    icon: CheckSquare,
  },
  {
    key: "teachers",
    label: "Teachers",
    href: "/staff/teachers",
    icon: GraduationCap,
  },
  {
    key: "announcements",
    label: "Announcements",
    href: "/staff/announcements",
    icon: Megaphone,
  },
  {
    key: "messages",
    label: "Messages",
    href: "/staff/messages",
    icon: Mail,
  },
  {
    key: "staff",
    label: "Staff",
    href: "/staff/staff",
    icon: ShieldCheck,
  },
  {
    key: "settings",
    label: "Settings",
    href: "/staff/settings",
    icon: Settings,
  },
  {
    key: "feedback",
    label: "Feedback",
    href: "/staff/feedback",
    icon: MessageSquareHeart,
  },
] as const;
