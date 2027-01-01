import { formatInTimeZone, getTimezoneOffset } from "date-fns-tz";
import type { PublicCampSettings } from "@/lib/supabase";

export const CAMP_TIMEZONE = "America/New_York";

export type RegistrationPhase = "before_open" | "open" | "waitlist" | "closed";

export interface RegistrationWindowState {
  phase: RegistrationPhase;
  badgeLabel: string;
  ctaLabel: string;
  ctaHref: string;
  countdownLabel: string;
  countdownTargetIso: string;
  isRegisterEnabled: boolean;
}

/**
 * Parses a date-only string (`YYYY-MM-DD`) at noon UTC so calendar formatting
 * never shifts by a day across timezones.
 */
function parseCalendarDate(dateIso: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
    return new Date(`${dateIso}T12:00:00Z`);
  }
  return new Date(dateIso);
}

/**
 * Returns the canonical ISO launch timestamp for the first morning of camp
 * (US Eastern EDT `-04:00` in July).
 */
export function getCampLaunchIso(campStartDate: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(campStartDate)) {
    return `${campStartDate}T09:30:00-04:00`;
  }
  return campStartDate;
}

/**
 * Computes the active registration window phase, badge text, CTA label/route,
 * and countdown target from staff-editable camp settings + live seat counts.
 */
export function getRegistrationWindowState(
  settings: Pick<
    PublicCampSettings,
    | "campStartDate"
    | "registrationOpensAt"
    | "registrationClosesAt"
    | "timezone"
  >,
  totalSeatsLeft: number,
  now: Date = new Date()
): RegistrationWindowState {
  const tz = settings.timezone || CAMP_TIMEZONE;
  const opensAt = new Date(settings.registrationOpensAt);
  const closesAt = new Date(settings.registrationClosesAt);
  const launchIso = getCampLaunchIso(settings.campStartDate);

  if (now.getTime() < opensAt.getTime()) {
    const openDateLabel = formatInTimeZone(opensAt, tz, "MMM d, yyyy");
    return {
      phase: "before_open",
      badgeLabel: `Registration opens ${openDateLabel}`,
      ctaLabel: "Registration Opens Soon",
      ctaHref: "/register",
      countdownLabel: "Registration opens in",
      countdownTargetIso: settings.registrationOpensAt,
      isRegisterEnabled: false,
    };
  }

  if (now.getTime() > closesAt.getTime()) {
    return {
      phase: "closed",
      badgeLabel: "Registration closed",
      ctaLabel: "Registration Closed",
      ctaHref: "/contact",
      countdownLabel: "Camp launches in",
      countdownTargetIso: launchIso,
      isRegisterEnabled: false,
    };
  }

  if (totalSeatsLeft <= 0) {
    return {
      phase: "waitlist",
      badgeLabel: "Camp full — waitlist open",
      ctaLabel: "Join the Waitlist",
      ctaHref: "/register",
      countdownLabel: "Camp launches in",
      countdownTargetIso: launchIso,
      isRegisterEnabled: true,
    };
  }

  return {
    phase: "open",
    badgeLabel: `${totalSeatsLeft} ${totalSeatsLeft === 1 ? "seat" : "seats"} remaining`,
    ctaLabel: "Register Now",
    ctaHref: "/register",
    countdownLabel: "Registration closes in",
    countdownTargetIso: settings.registrationClosesAt,
    isRegisterEnabled: true,
  };
}

/**
 * Formats a compact camp date range, e.g. `"July 12–23, 2027"` or
 * `"June 28 – July 9, 2027"` if spanning months.
 */
export function formatCampDateRange(
  startDateIso: string,
  endDateIso: string
): string {
  const start = parseCalendarDate(startDateIso);
  const end = parseCalendarDate(endDateIso);

  const startMonth = formatInTimeZone(start, "UTC", "MMMM");
  const endMonth = formatInTimeZone(end, "UTC", "MMMM");
  const startDay = formatInTimeZone(start, "UTC", "d");
  const endDay = formatInTimeZone(end, "UTC", "d");
  const endYear = formatInTimeZone(end, "UTC", "yyyy");

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}–${endDay}, ${endYear}`;
  }
  return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${endYear}`;
}

/**
 * Formats the full weekday camp date range, e.g.
 * `"Monday, July 12 – Friday, July 23, 2027"`.
 */
export function formatCampDateRangeLong(
  startDateIso: string,
  endDateIso: string
): string {
  const start = parseCalendarDate(startDateIso);
  const end = parseCalendarDate(endDateIso);

  const startStr = formatInTimeZone(start, "UTC", "EEEE, MMMM d");
  const endStr = formatInTimeZone(end, "UTC", "EEEE, MMMM d, yyyy");
  return `${startStr} – ${endStr}`;
}

/**
 * Formats a single camp day per DESIGN.md §10: `"Mon, Jul 12"`.
 */
export function formatDayShort(dateIso: string): string {
  const date = parseCalendarDate(dateIso);
  return formatInTimeZone(date, "UTC", "EEE, MMM d");
}

function formatTimeRangeInZone(
  startsAtIso: string,
  endsAtIso: string,
  timeZone: string
): string {
  const start = new Date(startsAtIso);
  const end = new Date(endsAtIso);

  const startPeriod = formatInTimeZone(start, timeZone, "a");
  const endPeriod = formatInTimeZone(end, timeZone, "a");

  const startFormatted =
    startPeriod === endPeriod
      ? formatInTimeZone(start, timeZone, "h:mm")
      : formatInTimeZone(start, timeZone, "h:mm a");
  const endFormatted = formatInTimeZone(end, timeZone, "h:mm a");

  return `${startFormatted}–${endFormatted}`;
}

/**
 * Formats a session range in US Eastern Time, e.g. `"9:30–10:30 AM ET"` or
 * `"11:00 AM–12:00 PM ET"`.
 */
export function formatEasternTimeRange(
  startsAtIso: string,
  endsAtIso: string,
  campTimeZone: string = CAMP_TIMEZONE
): string {
  return `${formatTimeRangeInZone(startsAtIso, endsAtIso, campTimeZone)} ET`;
}

/**
 * Returns true if `viewerTimeZone` has the exact same UTC offset as
 * `campTimeZone` at the given session timestamp.
 */
export function isSameTimezoneOffset(
  startsAtIso: string,
  viewerTimeZone: string,
  campTimeZone: string = CAMP_TIMEZONE
): boolean {
  try {
    const refDate = new Date(startsAtIso);
    const campOffset = getTimezoneOffset(campTimeZone, refDate);
    const viewerOffset = getTimezoneOffset(viewerTimeZone, refDate);
    return campOffset === viewerOffset;
  } catch {
    return true;
  }
}

/**
 * Formats a session range in the viewer's local timezone, e.g.
 * `"8:30–9:30 AM your time"`.
 */
export function formatViewerLocalTimeRange(
  startsAtIso: string,
  endsAtIso: string,
  viewerTimeZone: string
): string {
  try {
    const formatted = formatTimeRangeInZone(
      startsAtIso,
      endsAtIso,
      viewerTimeZone
    );
    return `${formatted} your time`;
  } catch {
    return "";
  }
}
