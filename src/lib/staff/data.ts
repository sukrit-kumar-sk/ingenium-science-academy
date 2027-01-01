import { redirect } from "next/navigation";
import { getDashboardPathForRole } from "@/lib/auth/constants";
import { getCurrentUserContext } from "@/lib/auth/session";
import { FALLBACK_CAMP_SETTINGS, getPublicCampSettings } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  getPreviewStaffDashboardData,
  type StaffAnnouncementRecord,
  type StaffContactMessageRecord,
  type StaffDashboardData,
  type StaffDivisionRecord,
  type StaffFeedbackRecord,
  type StaffMemberRecord,
  type StaffPendingInviteRecord,
  type StaffRegistrationRecord,
  type StaffSessionRecord,
  type StaffSubjectRecord,
  type StaffTeacherRecord,
} from "./preview-data";

/**
 * Server-only loader for all `/staff/*` routes.
 * - In unconfigured preview mode: returns fictional `@example.invalid` sample
 *   data with `isPreview: true` so every UI screen renders cleanly.
 * - In live Supabase mode: verifies `role === 'staff'` via `auth.getUser()`
 *   before loading any records, redirecting non-staff callers immediately.
 */
export async function getStaffDashboardData(): Promise<StaffDashboardData> {
  const ctx = await getCurrentUserContext();

  if (!ctx.configured) {
    return getPreviewStaffDashboardData();
  }

  if (!ctx.user) {
    redirect("/login?next=/staff");
  }

  if (ctx.role !== "staff") {
    redirect(getDashboardPathForRole(ctx.role, ctx.isApprovedStudent));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getPreviewStaffDashboardData();
  }

  const settings = await getPublicCampSettings();
  const campYear = settings.campYear ?? FALLBACK_CAMP_SETTINGS.campYear;

  const [
    divisionsRes,
    teachersRes,
    subjectsRes,
    sessionsRes,
    studentsRes,
    emergencyRes,
    consentsRes,
    profilesRes,
    announcementsRes,
    messagesRes,
    invitesRes,
    feedbackRes,
  ] = await Promise.all([
    supabase
      .from("divisions")
      .select("*")
      .eq("camp_year", campYear)
      .order("sort_order", { ascending: true }),
    supabase
      .from("staff_teachers")
      .select("*")
      .eq("camp_year", campYear)
      .order("sort_order", { ascending: true }),
    supabase
      .from("subjects")
      .select("*")
      .eq("camp_year", campYear)
      .order("day_number", { ascending: true }),
    supabase
      .from("sessions")
      .select("*")
      .eq("camp_year", campYear)
      .order("starts_at", { ascending: true }),
    supabase
      .from("students")
      .select("*")
      .eq("camp_year", campYear)
      .order("created_at", { ascending: false }),
    supabase.from("emergency_contacts").select("*"),
    supabase
      .from("consents")
      .select("student_id, consent_type, accepted, accepted_at, policy_version")
      .order("accepted_at", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, role, full_name, email, phone, created_at")
      .order("created_at", { ascending: true }),
    supabase
      .from("announcements")
      .select("*")
      .eq("camp_year", campYear)
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("staff_invites")
      .select("id, email, expires_at, accepted_at, created_at")
      .is("accepted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("feedback_responses")
      .select("*")
      .eq("camp_year", campYear)
      .order("created_at", { ascending: false }),
  ]);

  const rawDivisions = divisionsRes.data ?? [];
  const rawStudents = studentsRes.data ?? [];
  const rawProfiles = profilesRes.data ?? [];
  const rawEmergency = emergencyRes.data ?? [];
  const rawConsents = consentsRes.data ?? [];

  const profileById = new Map(rawProfiles.map((p) => [p.id, p]));
  const divisionById = new Map(rawDivisions.map((d) => [d.id, d]));
  const emergencyByStudentId = new Map(
    rawEmergency.map((ec) => [ec.student_id, ec])
  );
  const consentsByStudentId = new Map<
    string,
    StaffRegistrationRecord["consents"]
  >();

  for (const consent of rawConsents) {
    const list = consentsByStudentId.get(consent.student_id) ?? [];
    list.push({
      consent_type: consent.consent_type,
      accepted: consent.accepted,
      accepted_at: consent.accepted_at,
      policy_version: consent.policy_version,
    });
    consentsByStudentId.set(consent.student_id, list);
  }

  const registrations: StaffRegistrationRecord[] = rawStudents.map((s) => {
    const parent = profileById.get(s.parent_id);
    const emergency = emergencyByStudentId.get(s.id);
    const division = divisionById.get(s.division_id);

    return {
      id: s.id,
      first_name: s.first_name,
      last_name: s.last_name,
      username: s.username,
      grade: s.grade,
      birth_date: s.birth_date,
      school: s.school,
      interests: s.interests,
      google_email: s.google_email,
      division_id: s.division_id,
      division_name: division?.name ?? "Unassigned",
      status: s.status,
      photo_consent: s.photo_consent,
      created_at: s.created_at,
      parent_name: parent?.full_name ?? "Parent",
      parent_email: parent?.email ?? "",
      parent_phone: parent?.phone ?? null,
      emergency_contact_name: emergency?.name ?? null,
      emergency_contact_phone: emergency?.phone ?? null,
      consents: consentsByStudentId.get(s.id) ?? [],
    };
  });

  const divisions: StaffDivisionRecord[] = rawDivisions.map((d) => {
    const approved = rawStudents.filter(
      (s) => s.division_id === d.id && s.status === "approved"
    ).length;
    const pending = rawStudents.filter(
      (s) => s.division_id === d.id && s.status === "pending"
    ).length;
    const waitlist = rawStudents.filter(
      (s) => s.division_id === d.id && s.status === "waitlist"
    ).length;

    return {
      id: d.id,
      camp_year: d.camp_year,
      slug: d.slug,
      name: d.name,
      recommended_grades: d.recommended_grades,
      capacity: d.capacity,
      classroom_code: d.classroom_code,
      classroom_link: d.classroom_link,
      sort_order: d.sort_order,
      approved_count: approved,
      pending_count: pending,
      waitlist_count: waitlist,
      seats_left: Math.max(d.capacity - (approved + pending), 0),
    };
  });

  const teachers: StaffTeacherRecord[] = (teachersRes.data ?? []).map((t) => ({
    id: t.id,
    camp_year: t.camp_year,
    profile_id: t.profile_id,
    name: t.name,
    role_title: t.role_title,
    bio: t.bio,
    fun_fact: t.fun_fact,
    photo_url: t.photo_url,
    sort_order: t.sort_order,
    is_active: t.is_active,
  }));

  const subjects: StaffSubjectRecord[] = (subjectsRes.data ?? []).map((s) => ({
    id: s.id,
    camp_year: s.camp_year,
    day_number: s.day_number,
    date: s.date,
    week: s.week === 2 ? 2 : 1,
    slug: s.slug,
    title: s.title,
    description: s.description,
    real_world_application: s.real_world_application,
    teacher_id: s.teacher_id,
    accent_color: s.accent_color,
    icon_name: s.icon_name,
    image_url: s.image_url,
    paired_subject_id: s.paired_subject_id,
  }));

  const sessions: StaffSessionRecord[] = (sessionsRes.data ?? []).map((se) => ({
    id: se.id,
    camp_year: se.camp_year,
    subject_id: se.subject_id,
    division_id: se.division_id,
    starts_at: se.starts_at,
    ends_at: se.ends_at,
    agenda: se.agenda,
    meet_link: se.meet_link,
    classroom_link: se.classroom_link,
    recording_link: se.recording_link,
  }));

  const announcements: StaffAnnouncementRecord[] = (
    announcementsRes.data ?? []
  ).map((a) => ({
    id: a.id,
    camp_year: a.camp_year,
    title: a.title,
    message: a.message,
    division_id: a.division_id,
    action_label: a.action_label,
    action_href: a.action_href,
    active: a.active,
    expires_at: a.expires_at,
    created_at: a.created_at,
  }));

  const messages: StaffContactMessageRecord[] = (messagesRes.data ?? []).map(
    (m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      subject: m.subject,
      message: m.message,
      is_read: m.is_read,
      read_by: m.read_by,
      created_at: m.created_at,
    })
  );

  const staffMembers: StaffMemberRecord[] = rawProfiles
    .filter((p) => p.role === "staff")
    .map((p) => ({
      id: p.id,
      full_name: p.full_name,
      email: p.email,
      phone: p.phone,
      created_at: p.created_at,
    }));

  const pendingInvites: StaffPendingInviteRecord[] = (
    invitesRes.data ?? []
  ).map((inv) => ({
    id: inv.id,
    email: inv.email,
    expires_at: inv.expires_at,
    accepted_at: inv.accepted_at,
    created_at: inv.created_at,
  }));

  const feedback: StaffFeedbackRecord[] = (feedbackRes.data ?? []).map((f) => ({
    id: f.id,
    camp_year: f.camp_year,
    respondent_name:
      profileById.get(f.respondent_profile_id)?.full_name ?? "Camper Family",
    respondent_role: f.respondent_role,
    rating: f.rating,
    favorite_part: f.favorite_part,
    improvement_suggestion: f.improvement_suggestion,
    testimonial: f.testimonial,
    allow_public_testimonial: f.allow_public_testimonial,
    created_at: f.created_at,
  }));

  return {
    isPreview: false,
    currentUserId: ctx.user.id,
    currentUserName: ctx.profile?.full_name ?? "Staff Member",
    divisions,
    teachers,
    subjects,
    sessions,
    registrations,
    announcements,
    messages,
    staffMembers,
    pendingInvites,
    feedback,
    settings,
  };
}
