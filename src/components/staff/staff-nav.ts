import type { LucideIcon } from "lucide-react";
import {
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
    | "attendance"
    | "homework"
    | "teachers"
    | "announcements"
    | "messages"
    | "staff"
    | "settings"
    | "feedback";
  label: string;
  mobileLabel?: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

/**
 * Staff Console navigation aligned with the Google Classroom-first model:
 * Highlights Registrations, Schedule, Sessions & Classroom Links, Attendance,
 * Classroom hub (`/staff/homework`), Announcements, Messages, Staff, Settings,
 * and Feedback.
 */
export const STAFF_NAV_DEFINITIONS: readonly StaffNavDefinition[] = [
  {
    key: "overview",
    label: "Overview",
    mobileLabel: "Home",
    href: "/staff",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    key: "registrations",
    label: "Registrations",
    mobileLabel: "Signups",
    href: "/staff/registrations",
    icon: Users,
  },
  {
    key: "schedule",
    label: "Schedule",
    mobileLabel: "Schedule",
    href: "/staff/schedule",
    icon: CalendarDays,
  },
  {
    key: "sessions",
    label: "Sessions & Links",
    mobileLabel: "Sessions",
    href: "/staff/sessions",
    icon: Video,
  },
  {
    key: "attendance",
    label: "Attendance",
    mobileLabel: "Attend",
    href: "/staff/attendance",
    icon: CheckSquare,
  },
  {
    key: "homework",
    label: "Classroom",
    href: "/staff/homework",
    icon: GraduationCap,
  },
  {
    key: "teachers",
    label: "Teachers",
    href: "/staff/teachers",
    icon: Users,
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
