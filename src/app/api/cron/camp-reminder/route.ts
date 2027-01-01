import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSiteOrigin } from "@/lib/auth/constants";
import { renderCampStartsMondayEmail, sendCampEmail } from "@/lib/email";
import { getPublicCampSettings } from "@/lib/supabase";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { formatCampDateRangeLong } from "@/lib/time";

function verifyBearerSecret(
  authHeader: string | null,
  expectedSecret: string | undefined
): boolean {
  const secret = expectedSecret?.trim();
  if (!secret || secret === "your-random-cron-secret") {
    return false;
  }
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const provided = authHeader.slice("Bearer ".length).trim();
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * GET /api/cron/camp-reminder
 * Vercel Cron endpoint (`0 13 * * 1`) that sends the "Camp Starts Monday!"
 * reminder to parents of approved students when camp launch is within 0–3 days.
 * Strictly protected by `Authorization: Bearer ${CRON_SECRET}`.
 */
export async function GET(request: NextRequest) {
  const authorized = verifyBearerSecret(
    request.headers.get("authorization"),
    process.env.CRON_SECRET
  );

  if (!authorized) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  const settings = await getPublicCampSettings();
  const startMs = Date.parse(`${settings.campStartDate}T09:30:00-04:00`);
  const nowMs = Date.now();
  const msUntilStart = startMs - nowMs;
  const daysUntilStart = msUntilStart / (24 * 60 * 60 * 1000);

  const allowForce =
    process.env.NODE_ENV !== "production" &&
    request.nextUrl.searchParams.get("force") === "1";

  // Only send right before camp launch (within 3 days before start, up to 12h after start)
  if (!allowForce && (daysUntilStart > 3 || daysUntilStart < -0.5)) {
    return NextResponse.json(
      {
        ok: true,
        sent: 0,
        skipped: 0,
        reason: "Outside camp launch reminder window.",
      },
      { status: 200 }
    );
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json(
      {
        ok: true,
        mode: "preview",
        sent: 0,
        skipped: 0,
        reason: "Supabase admin client not configured.",
      },
      { status: 200 }
    );
  }

  const [studentsRes, divisionsRes, profilesRes] = await Promise.all([
    admin
      .from("students")
      .select("id, first_name, parent_id, division_id")
      .eq("camp_year", settings.campYear)
      .eq("status", "approved"),
    admin
      .from("divisions")
      .select("id, name")
      .eq("camp_year", settings.campYear),
    admin.from("profiles").select("id, full_name, email").eq("role", "parent"),
  ]);

  const divisionById = new Map(
    (divisionsRes.data ?? []).map((d) => [d.id, d.name])
  );
  const parentById = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));

  const siteUrl = getSiteOrigin();
  const startDateLabel = formatCampDateRangeLong(
    settings.campStartDate,
    settings.campEndDate
  );

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const student of studentsRes.data ?? []) {
    const parent = parentById.get(student.parent_id);
    if (!parent?.email) continue;

    const parentFirstName = parent.full_name.split(/\s+/)[0] || "Parent";
    const divisionName =
      divisionById.get(student.division_id) ?? "Explorer Division";

    const email = renderCampStartsMondayEmail({
      parentFirstName,
      studentFirstName: student.first_name,
      divisionName,
      startDateLabel,
      dashboardUrl: `${siteUrl}/login`,
      campName: settings.campName,
    });

    const result = await sendCampEmail({
      templateKey: "camp_starts_monday",
      to: parent.email,
      email,
    });

    if (result.status === "sent") sent++;
    else if (result.status === "skipped") skipped++;
    else failed++;
  }

  return NextResponse.json(
    {
      ok: true,
      sent,
      skipped,
      failed,
    },
    { status: 200 }
  );
}
