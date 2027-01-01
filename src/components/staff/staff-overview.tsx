"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  Users,
  Video,
} from "lucide-react";
import {
  Button,
  GlassCard,
  ProgressBar,
  StatCard,
  StatusBadge,
} from "@/components/ui";
import { formatGradeLabel } from "@/lib/registration";
import type { StaffDashboardData } from "@/lib/staff";
import { formatDayShort, formatEasternTimeRange } from "@/lib/time";

export interface StaffOverviewProps {
  data: StaffDashboardData;
}

/**
 * Staff Console Overview (DESIGN.md §9.10):
 * 4 KPI StatCards, Registrations-per-Division breakdown bars, Pending Approvals
 * quick queue, and Upcoming Sessions readiness snapshot.
 */
export function StaffOverview({ data }: StaffOverviewProps) {
  const approvedCount = data.registrations.filter(
    (r) => r.status === "approved"
  ).length;
  const pendingRegistrations = data.registrations.filter(
    (r) => r.status === "pending"
  );
  const waitlistCount = data.registrations.filter(
    (r) => r.status === "waitlist"
  ).length;
  const unreadMessagesCount = data.messages.filter((m) => !m.is_read).length;

  const totalCapacity = data.divisions.reduce((sum, d) => sum + d.capacity, 0);
  const activeEnrolled = approvedCount + pendingRegistrations.length;

  const subjectById = new Map(data.subjects.map((s) => [s.id, s]));
  const divisionById = new Map(data.divisions.map((d) => [d.id, d]));

  const upcomingSessions = data.sessions.slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Registered"
          value={`${activeEnrolled}/${totalCapacity}`}
          subtext={`${approvedCount} approved · ${Math.max(totalCapacity - activeEnrolled, 0)} seats open`}
          accent="gold"
          icon={<Users className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Pending Review"
          value={pendingRegistrations.length}
          subtext={
            pendingRegistrations.length > 0
              ? "Waiting for staff approval"
              : "All caught up!"
          }
          accent={pendingRegistrations.length > 0 ? "gold" : "success"}
          icon={<Clock className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Waitlisted"
          value={waitlistCount}
          subtext="Notified if a seat opens"
          accent="cyan"
          icon={<CalendarDays className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Unread Messages"
          value={unreadMessagesCount}
          subtext={`${data.messages.length} total in contact inbox`}
          accent={unreadMessagesCount > 0 ? "cyan" : "success"}
          icon={<Mail className="size-5" aria-hidden="true" />}
        />
      </div>

      {/* Main 2-column grid: Division Enrollment + Pending Queue */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Registrations per Division bar chart */}
        <GlassCard className="p-6 xl:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-ink-50">
                Registrations by Division
              </h2>
              <p className="text-xs text-ink-300">
                Approved + pending seats compared against division capacity
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/staff/settings">Edit Capacities</Link>
            </Button>
          </div>

          <div className="flex flex-col gap-5">
            {data.divisions.map((div) => {
              const occupied = div.approved_count + div.pending_count;
              const tone =
                div.seats_left <= 0
                  ? "danger"
                  : div.seats_left <= 5
                    ? "warning"
                    : "cyan";
              return (
                <div
                  key={div.id}
                  className="rounded-xl border border-white/8 bg-space-900/60 p-4"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-semibold text-ink-50">
                        {div.name}
                      </p>
                      <p className="text-xs text-ink-300">
                        {div.recommended_grades}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge variant="approved">
                        {div.approved_count} approved
                      </StatusBadge>
                      <StatusBadge variant="pending">
                        {div.pending_count} pending
                      </StatusBadge>
                      {div.waitlist_count > 0 && (
                        <StatusBadge variant="waitlist">
                          {div.waitlist_count} waitlist
                        </StatusBadge>
                      )}
                    </div>
                  </div>
                  <ProgressBar
                    value={occupied}
                    max={div.capacity}
                    valueLabel={`${occupied} / ${div.capacity} filled (${div.seats_left} left)`}
                    tone={tone}
                    size="sm"
                  />
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Pending Approvals Quick Queue */}
        <GlassCard className="flex flex-col justify-between p-6 xl:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-semibold text-ink-50">
                  Pending Approvals
                </h2>
                <p className="text-xs text-ink-300">
                  Newest registrations waiting on review
                </p>
              </div>
              <StatusBadge variant="pending" dot>
                {pendingRegistrations.length} pending
              </StatusBadge>
            </div>

            {pendingRegistrations.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-white/8 bg-space-900/50 px-4 py-10 text-center">
                <CheckCircle2
                  className="mb-2 size-8 text-success"
                  aria-hidden="true"
                />
                <p className="font-heading text-sm font-semibold text-ink-50">
                  Zero pending registrations
                </p>
                <p className="mt-1 text-xs text-ink-300">
                  Every submitted student has been reviewed.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/8">
                {pendingRegistrations.slice(0, 5).map((reg) => (
                  <li
                    key={reg.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-semibold text-ink-50">
                        {reg.first_name} {reg.last_name}
                      </p>
                      <p className="truncate text-xs text-ink-300">
                        {formatGradeLabel(reg.grade)} · {reg.division_name}
                      </p>
                    </div>
                    <StatusBadge variant="pending">Pending</StatusBadge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5 border-t border-white/8 pt-4">
            <Button
              variant="primary"
              size="sm"
              trailingIcon={
                <ArrowRight className="size-4" aria-hidden="true" />
              }
              className="w-full"
              asChild
            >
              <Link href="/staff/registrations">Review All Registrations</Link>
            </Button>
          </div>
        </GlassCard>
      </div>

      {/* Upcoming / Scheduled Sessions Snapshot */}
      <GlassCard className="p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold text-ink-50">
              Upcoming Camp Sessions
            </h2>
            <p className="text-xs text-ink-300">
              Live Eastern Time slots and private Meet / Classroom link status
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            trailingIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            asChild
          >
            <Link href="/staff/sessions">Manage All Sessions</Link>
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs font-semibold tracking-[0.08em] text-ink-300 uppercase">
                <th className="py-2.5 pr-4">Day &amp; Subject</th>
                <th className="py-2.5 pr-4">Division</th>
                <th className="py-2.5 pr-4">Time (ET)</th>
                <th className="py-2.5">Links</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {upcomingSessions.map((sess) => {
                const subj = subjectById.get(sess.subject_id);
                const div = divisionById.get(sess.division_id);
                return (
                  <tr key={sess.id} className="h-[44px]">
                    <td className="py-2.5 pr-4 font-medium text-ink-50">
                      {subj
                        ? `Day ${subj.day_number} (${formatDayShort(subj.date)}) · ${subj.title}`
                        : `Subject #${sess.subject_id}`}
                    </td>
                    <td className="py-2.5 pr-4 text-ink-300">
                      {div?.name ?? `Division #${sess.division_id}`}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-ink-300">
                      {formatEasternTimeRange(
                        sess.starts_at,
                        sess.ends_at,
                        data.settings.timezone
                      )}
                    </td>
                    <td className="py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          variant={sess.meet_link ? "approved" : "neutral"}
                        >
                          <Video className="size-3" aria-hidden="true" />
                          {sess.meet_link ? "Meet Set" : "No Meet"}
                        </StatusBadge>
                        <StatusBadge
                          variant={sess.classroom_link ? "info" : "neutral"}
                        >
                          {sess.classroom_link
                            ? "Classroom Set"
                            : "No Classroom"}
                        </StatusBadge>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
