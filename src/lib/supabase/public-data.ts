import type { Json, XpRulesSetting } from "@/types";
import { createPublicSupabaseClient } from "./public-client";
import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_DIVISIONS,
  FALLBACK_SESSIONS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
  type PublicCampSettings,
  type PublicDivisionRecord,
  type PublicSessionRecord,
  type PublicSubjectRecord,
  type PublicTeacherRecord,
} from "./seed-fallback";

export interface PublicTeacherWithSubjects extends PublicTeacherRecord {
  subjects: PublicSubjectRecord[];
}

export interface PublicDivisionWithSampleSession extends PublicDivisionRecord {
  sampleSession: PublicSessionRecord | null;
}

export interface PublicHomeData {
  settings: PublicCampSettings;
  divisions: PublicDivisionWithSampleSession[];
  teachers: PublicTeacherWithSubjects[];
  subjects: PublicSubjectRecord[];
  sessions: PublicSessionRecord[];
  totalCapacity: number;
  totalSeatsLeft: number;
}

export interface PublicCurriculumData {
  settings: PublicCampSettings;
  divisions: PublicDivisionRecord[];
  teachers: PublicTeacherRecord[];
  subjects: PublicSubjectRecord[];
  sessions: PublicSessionRecord[];
}

function asString(value: Json | undefined, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0
    ? value
    : fallback;
}

function asNumber(value: Json | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: Json | undefined, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asXpRules(
  value: Json | undefined,
  fallback: XpRulesSetting
): XpRulesSetting {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return fallback;
  }
  const obj = value as Record<string, Json | undefined>;
  return {
    attendance: asNumber(obj.attendance, fallback.attendance),
    homework_submit: asNumber(obj.homework_submit, fallback.homework_submit),
    quiz_correct: asNumber(obj.quiz_correct, fallback.quiz_correct),
    subject_badge: asNumber(obj.subject_badge, fallback.subject_badge),
  };
}

/**
 * Fetches public camp settings (`settings.is_public = true`), falling back
 * to seed defaults if Supabase is unconfigured or temporarily unreachable.
 */
export async function getPublicCampSettings(): Promise<PublicCampSettings> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return FALLBACK_CAMP_SETTINGS;
  }

  try {
    const { data, error } = await supabase
      .from("settings")
      .select("key, value")
      .eq("is_public", true);

    if (error || !data || data.length === 0) {
      return FALLBACK_CAMP_SETTINGS;
    }

    const map = new Map<string, Json>();
    for (const row of data) {
      map.set(row.key, row.value);
    }

    return {
      campName: asString(map.get("camp_name"), FALLBACK_CAMP_SETTINGS.campName),
      campYear: asNumber(map.get("camp_year"), FALLBACK_CAMP_SETTINGS.campYear),
      campStartDate: asString(
        map.get("camp_start_date"),
        FALLBACK_CAMP_SETTINGS.campStartDate
      ),
      campEndDate: asString(
        map.get("camp_end_date"),
        FALLBACK_CAMP_SETTINGS.campEndDate
      ),
      registrationOpensAt: asString(
        map.get("registration_opens_at"),
        FALLBACK_CAMP_SETTINGS.registrationOpensAt
      ),
      registrationClosesAt: asString(
        map.get("registration_closes_at"),
        FALLBACK_CAMP_SETTINGS.registrationClosesAt
      ),
      timezone: asString(map.get("timezone"), FALLBACK_CAMP_SETTINGS.timezone),
      contactEmail: asString(
        map.get("contact_email"),
        FALLBACK_CAMP_SETTINGS.contactEmail
      ),
      donateEnabled: asBoolean(
        map.get("donate_enabled"),
        FALLBACK_CAMP_SETTINGS.donateEnabled
      ),
      xpRules: asXpRules(map.get("xp_rules"), FALLBACK_CAMP_SETTINGS.xpRules),
      certificateMinAttendance: asNumber(
        map.get("certificate_min_attendance"),
        FALLBACK_CAMP_SETTINGS.certificateMinAttendance
      ),
    };
  } catch {
    return FALLBACK_CAMP_SETTINGS;
  }
}

/**
 * Fetches divisions from the safe `public_divisions` view (excludes Classroom
 * links and invite codes).
 */
export async function getPublicDivisions(
  campYear?: number
): Promise<PublicDivisionRecord[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [...FALLBACK_DIVISIONS];
  }

  try {
    let query = supabase
      .from("public_divisions")
      .select(
        "id, camp_year, slug, name, recommended_grades, capacity, sort_order, seats_left"
      )
      .order("sort_order", { ascending: true });

    if (campYear !== undefined) {
      query = query.eq("camp_year", campYear);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [...FALLBACK_DIVISIONS];
    }

    const normalized: PublicDivisionRecord[] = [];
    for (const row of data) {
      if (
        row.id === null ||
        row.camp_year === null ||
        row.slug === null ||
        row.name === null ||
        row.recommended_grades === null ||
        row.capacity === null
      ) {
        continue;
      }
      normalized.push({
        id: row.id,
        camp_year: row.camp_year,
        slug: row.slug,
        name: row.name,
        recommended_grades: row.recommended_grades,
        capacity: row.capacity,
        sort_order: row.sort_order ?? 0,
        seats_left: row.seats_left ?? row.capacity,
      });
    }

    return normalized.length > 0 ? normalized : [...FALLBACK_DIVISIONS];
  } catch {
    return [...FALLBACK_DIVISIONS];
  }
}

/**
 * Fetches active instructors from the safe `public_teachers` view (excludes
 * internal `profile_id`).
 */
export async function getPublicTeachers(
  campYear?: number
): Promise<PublicTeacherRecord[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [...FALLBACK_TEACHERS];
  }

  try {
    let query = supabase
      .from("public_teachers")
      .select(
        "id, camp_year, name, role_title, bio, fun_fact, photo_url, sort_order"
      )
      .order("sort_order", { ascending: true });

    if (campYear !== undefined) {
      query = query.eq("camp_year", campYear);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [...FALLBACK_TEACHERS];
    }

    const normalized: PublicTeacherRecord[] = [];
    for (const row of data) {
      if (
        row.id === null ||
        row.camp_year === null ||
        row.name === null ||
        row.role_title === null ||
        row.bio === null
      ) {
        continue;
      }
      normalized.push({
        id: row.id,
        camp_year: row.camp_year,
        name: row.name,
        role_title: row.role_title,
        bio: row.bio,
        fun_fact: row.fun_fact,
        photo_url: row.photo_url,
        sort_order: row.sort_order ?? 0,
      });
    }

    return normalized.length > 0 ? normalized : [...FALLBACK_TEACHERS];
  } catch {
    return [...FALLBACK_TEACHERS];
  }
}

/**
 * Fetches public 10-day curriculum subjects ordered by `day_number`.
 */
export async function getPublicSubjects(
  campYear?: number
): Promise<PublicSubjectRecord[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [...FALLBACK_SUBJECTS];
  }

  try {
    let query = supabase
      .from("subjects")
      .select(
        "id, camp_year, day_number, date, week, slug, title, description, real_world_application, teacher_id, accent_color, icon_name, image_url, paired_subject_id"
      )
      .order("day_number", { ascending: true });

    if (campYear !== undefined) {
      query = query.eq("camp_year", campYear);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [...FALLBACK_SUBJECTS];
    }

    return data.map((row) => ({
      ...row,
      week: row.week === 2 ? 2 : 1,
    }));
  } catch {
    return [...FALLBACK_SUBJECTS];
  }
}

/**
 * Fetches public session times & agendas from the safe `public_sessions` view.
 * NEVER queries `sessions` directly and NEVER returns Meet/Classroom/recording links.
 */
export async function getPublicSessions(
  campYear?: number
): Promise<PublicSessionRecord[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return [...FALLBACK_SESSIONS];
  }

  try {
    let query = supabase
      .from("public_sessions")
      .select(
        "id, camp_year, subject_id, division_id, starts_at, ends_at, agenda"
      )
      .order("starts_at", { ascending: true });

    if (campYear !== undefined) {
      query = query.eq("camp_year", campYear);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return [...FALLBACK_SESSIONS];
    }

    const normalized: PublicSessionRecord[] = [];
    for (const row of data) {
      if (
        row.id === null ||
        row.camp_year === null ||
        row.subject_id === null ||
        row.division_id === null ||
        row.starts_at === null ||
        row.ends_at === null
      ) {
        continue;
      }
      normalized.push({
        id: row.id,
        camp_year: row.camp_year,
        subject_id: row.subject_id,
        division_id: row.division_id,
        starts_at: row.starts_at,
        ends_at: row.ends_at,
        agenda: row.agenda,
      });
    }

    return normalized.length > 0 ? normalized : [...FALLBACK_SESSIONS];
  } catch {
    return [...FALLBACK_SESSIONS];
  }
}

/**
 * Fetches all public data needed for the Homepage and About pages in parallel.
 */
export async function getPublicHomeData(): Promise<PublicHomeData> {
  const settings = await getPublicCampSettings();
  const [divisions, teachers, subjects, sessions] = await Promise.all([
    getPublicDivisions(settings.campYear),
    getPublicTeachers(settings.campYear),
    getPublicSubjects(settings.campYear),
    getPublicSessions(settings.campYear),
  ]);

  const subjectsByTeacher = new Map<string, PublicSubjectRecord[]>();
  for (const subject of subjects) {
    if (!subject.teacher_id) continue;
    const list = subjectsByTeacher.get(subject.teacher_id) ?? [];
    list.push(subject);
    subjectsByTeacher.set(subject.teacher_id, list);
  }

  const teachersWithSubjects: PublicTeacherWithSubjects[] = teachers.map(
    (teacher) => ({
      ...teacher,
      subjects: subjectsByTeacher.get(teacher.id) ?? [],
    })
  );

  const firstSessionByDivision = new Map<number, PublicSessionRecord>();
  for (const session of sessions) {
    if (!firstSessionByDivision.has(session.division_id)) {
      firstSessionByDivision.set(session.division_id, session);
    }
  }

  const divisionsWithSession: PublicDivisionWithSampleSession[] = divisions.map(
    (division) => ({
      ...division,
      sampleSession: firstSessionByDivision.get(division.id) ?? null,
    })
  );

  const totalCapacity = divisions.reduce((sum, d) => sum + d.capacity, 0);
  const totalSeatsLeft = divisions.reduce((sum, d) => sum + d.seats_left, 0);

  return {
    settings,
    divisions: divisionsWithSession,
    teachers: teachersWithSubjects,
    subjects,
    sessions,
    totalCapacity,
    totalSeatsLeft,
  };
}

/**
 * Fetches all public data needed for the interactive Curriculum timeline.
 */
export async function getPublicCurriculumData(): Promise<PublicCurriculumData> {
  const settings = await getPublicCampSettings();
  const [divisions, teachers, subjects, sessions] = await Promise.all([
    getPublicDivisions(settings.campYear),
    getPublicTeachers(settings.campYear),
    getPublicSubjects(settings.campYear),
    getPublicSessions(settings.campYear),
  ]);

  return {
    settings,
    divisions,
    teachers,
    subjects,
    sessions,
  };
}
