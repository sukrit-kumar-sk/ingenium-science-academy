import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { formatGradeLabel } from "@/lib/registration";
import {
  getPreviewStaffDashboardData,
  type StaffRegistrationRecord,
} from "@/lib/staff/preview-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const FORMULA_PREFIX_REGEX = /^[\s]*[=+\-@\t\r]/;

/**
 * Escapes a CSV cell per RFC 4180 and neutralizes spreadsheet formula
 * injection (`=`, `+`, `-`, `@`, tab, CR) by prefixing a leading apostrophe.
 */
function escapeCsvCell(
  raw: string | number | boolean | null | undefined
): string {
  const str = raw === null || raw === undefined ? "" : String(raw);
  const safe = FORMULA_PREFIX_REGEX.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

function buildRegistrationsCsv(rows: StaffRegistrationRecord[]): string {
  const header = [
    "Division",
    "Status",
    "First Name",
    "Last Name",
    "Grade",
    "Username",
    "Google Email",
    "Parent Email",
    "Photo Consent",
  ]
    .map(escapeCsvCell)
    .join(",");

  const bodyLines = rows.map((row) =>
    [
      row.division_name,
      row.status,
      row.first_name,
      row.last_name,
      formatGradeLabel(row.grade),
      row.username,
      row.google_email ?? "",
      row.parent_email,
      row.photo_consent ? "Yes" : "No",
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [header, ...bodyLines].join("\r\n");
}

/**
 * GET /api/staff/registrations/export?divisionId=...&status=...
 * Staff-only CSV export for importing student emails into Google Classroom.
 * Enforces verified `role === 'staff'` in live mode and returns fictional
 * `@example.invalid` sample CSV rows in unconfigured preview mode.
 */
export async function GET(request: NextRequest) {
  const divisionParam = request.nextUrl.searchParams.get("divisionId");
  const statusParam = request.nextUrl.searchParams.get("status");

  const divisionIdFilter =
    divisionParam && /^\d+$/.test(divisionParam)
      ? Number.parseInt(divisionParam, 10)
      : null;

  const validStatuses = new Set([
    "pending",
    "approved",
    "waitlist",
    "rejected",
  ]);
  const statusFilter =
    statusParam && validStatuses.has(statusParam) ? statusParam : null;

  const ctx = await getCurrentUserContext();

  let rows: StaffRegistrationRecord[];

  if (!ctx.configured) {
    rows = getPreviewStaffDashboardData().registrations;
  } else {
    if (!ctx.user) {
      return NextResponse.json(
        { ok: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    if (ctx.role !== "staff") {
      return NextResponse.json(
        { ok: false, error: "Staff permission required." },
        { status: 403 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      rows = getPreviewStaffDashboardData().registrations;
    } else {
      const [studentsRes, divisionsRes, profilesRes] = await Promise.all([
        supabase
          .from("students")
          .select("*")
          .order("last_name", { ascending: true }),
        supabase.from("divisions").select("id, name"),
        supabase.from("profiles").select("id, full_name, email, phone"),
      ]);

      const divisionNameById = new Map(
        (divisionsRes.data ?? []).map((d) => [d.id, d.name])
      );
      const profileById = new Map(
        (profilesRes.data ?? []).map((p) => [p.id, p])
      );

      rows = (studentsRes.data ?? []).map((s) => {
        const parent = profileById.get(s.parent_id);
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
          division_name: divisionNameById.get(s.division_id) ?? "Unassigned",
          status: s.status,
          photo_consent: s.photo_consent,
          created_at: s.created_at,
          parent_name: parent?.full_name ?? "Parent",
          parent_email: parent?.email ?? "",
          parent_phone: parent?.phone ?? null,
          emergency_contact_name: null,
          emergency_contact_phone: null,
          consents: [],
        };
      });
    }
  }

  const filtered = rows.filter((row) => {
    if (divisionIdFilter !== null && row.division_id !== divisionIdFilter) {
      return false;
    }
    if (statusFilter !== null && row.status !== statusFilter) {
      return false;
    }
    return true;
  });

  const csv = buildRegistrationsCsv(filtered);
  const filename = divisionIdFilter
    ? `ingenium-registrations-division-${divisionIdFilter}.csv`
    : "ingenium-registrations.csv";

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
