import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { renderCertificatePdfBuffer } from "@/lib/gamification/certificate-pdf";
import { isCertificateEligible } from "@/lib/gamification/engine";
import {
  FALLBACK_CAMP_SETTINGS,
  FALLBACK_SUBJECTS,
  FALLBACK_TEACHERS,
  getPublicCampSettings,
  getPublicDivisions,
  getPublicSubjects,
  getPublicTeachers,
} from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatCampDateRangeLong } from "@/lib/time";

/**
 * GET /api/certificate/[studentId]
 * Generates and streams a landscape navy + gold Certificate of Completion PDF
 * via `@react-pdf/renderer`.
 *
 * Security (agents.md §4):
 * - In live mode: verifies caller is the student themselves, their parent, or
 *   staff, AND verifies `attendedCount >= certificateMinAttendance`.
 *   `?preview=1` is completely ignored in live mode.
 * - In unconfigured preview mode: allows `?preview=1` to return a real sample
 *   PDF for visual/QA testing.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ studentId: string }> }
) {
  const { studentId } = await context.params;
  const ctx = await getCurrentUserContext();

  if (!ctx.configured) {
    const isExplicitPreview =
      request.nextUrl.searchParams.get("preview") === "1";

    if (!isExplicitPreview) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const pdfBuffer = await renderCertificatePdfBuffer({
      campName: FALLBACK_CAMP_SETTINGS.campName,
      studentFullName: "Maya Starlight",
      divisionName: "Upper Elementary",
      campDateRangeLabel: formatCampDateRangeLong(
        FALLBACK_CAMP_SETTINGS.campStartDate,
        FALLBACK_CAMP_SETTINGS.campEndDate
      ),
      attendedCount: 9,
      totalSessions: 10,
      earnedBadgeLabels: FALLBACK_SUBJECTS.slice(0, 8).map((s) => s.title),
      instructorNames: FALLBACK_TEACHERS.map((t) => t.name),
      issuedDateLabel: "July 23, 2027",
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'inline; filename="ingenium-certificate-preview.pdf"',
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // Live Supabase mode — strictly verify caller identity & authorization
  if (!ctx.user) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Service unavailable." },
      { status: 503 }
    );
  }

  const isStaff = ctx.role === "staff";
  const resolvedStudentId =
    studentId === "me" && ctx.student ? ctx.student.id : studentId;
  const isSelfStudent =
    ctx.role === "student" &&
    ctx.isApprovedStudent &&
    ctx.student?.id === resolvedStudentId;
  const isParent = ctx.role === "parent";

  if (!isStaff && !isSelfStudent && !isParent) {
    return NextResponse.json(
      {
        ok: false,
        error: "You do not have permission to view this certificate.",
      },
      { status: 403 }
    );
  }

  const { data: student, error: studentError } = await supabase
    .from("students")
    .select(
      "id, parent_id, first_name, last_name, division_id, status, camp_year"
    )
    .eq("id", resolvedStudentId)
    .maybeSingle();

  if (studentError || !student) {
    return NextResponse.json(
      { ok: false, error: "Student record not found." },
      { status: 404 }
    );
  }

  if (isParent && student.parent_id !== ctx.user.id) {
    return NextResponse.json(
      {
        ok: false,
        error: "You can only download certificates for your own children.",
      },
      { status: 403 }
    );
  }

  if (student.status !== "approved" && !isStaff) {
    return NextResponse.json(
      {
        ok: false,
        error: "Certificate is available for approved students only.",
      },
      { status: 403 }
    );
  }

  const settings = await getPublicCampSettings();
  const campYear = student.camp_year ?? settings.campYear;

  const [divisions, subjects, teachers, attendanceRes, badgesRes] =
    await Promise.all([
      getPublicDivisions(campYear),
      getPublicSubjects(campYear),
      getPublicTeachers(campYear),
      supabase
        .from("attendance")
        .select("id")
        .eq("student_id", student.id)
        .eq("present", true),
      supabase
        .from("badges_earned")
        .select("subject_id, badge_key")
        .eq("student_id", student.id),
    ]);

  const attendedCount = (attendanceRes.data ?? []).length;
  if (
    !isStaff &&
    !isCertificateEligible(attendedCount, settings.certificateMinAttendance)
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: `Certificate unlocks after attending at least ${settings.certificateMinAttendance} sessions.`,
      },
      { status: 403 }
    );
  }

  const division = divisions.find((d) => d.id === student.division_id);
  const subjectById = new Map(subjects.map((s) => [s.id, s.title]));
  const earnedBadgeLabels = (badgesRes.data ?? [])
    .map((b) =>
      b.subject_id
        ? (subjectById.get(b.subject_id) ?? b.badge_key)
        : b.badge_key
    )
    .filter(Boolean);

  const studentFullName = `${student.first_name} ${student.last_name}`.trim();
  const pdfBuffer = await renderCertificatePdfBuffer({
    campName: settings.campName,
    studentFullName,
    divisionName: division?.name ?? "Explorer Division",
    campDateRangeLabel: formatCampDateRangeLong(
      settings.campStartDate,
      settings.campEndDate
    ),
    attendedCount,
    totalSessions: subjects.length || 10,
    earnedBadgeLabels,
    instructorNames: teachers.map((t) => t.name),
    issuedDateLabel: new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date()),
  });

  const safeFileSlug =
    student.first_name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "student";

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="ingenium-certificate-${safeFileSlug}.pdf"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
