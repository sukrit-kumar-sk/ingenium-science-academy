"use client";

import { useMemo, useState } from "react";
import { formatInTimeZone } from "date-fns-tz";
import {
  MessageSquareQuote,
  Search,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Input, StatCard, StatusBadge } from "@/components/ui";
import type { StaffFeedbackRecord } from "@/lib/staff";
import { CAMP_TIMEZONE } from "@/lib/time";
import { cn } from "@/lib/utils";

export interface FeedbackViewerProps {
  feedback: StaffFeedbackRecord[];
  isPreview: boolean;
}

type RoleFilter = "all" | "parent" | "student";

function formatSubmittedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return formatInTimeZone(d, CAMP_TIMEZONE, "MMM d, yyyy");
}

function StarRatingDisplay({ rating }: { rating: number }) {
  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "size-4",
            star <= rating ? "fill-gold-400 text-gold-400" : "text-space-600"
          )}
          aria-hidden="true"
        />
      ))}
      <span className="ml-1 font-heading text-xs font-bold text-ink-50">
        {rating}/5
      </span>
    </div>
  );
}

export function FeedbackViewer({ feedback, isPreview }: FeedbackViewerProps) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [testimonialsOnly, setTestimonialsOnly] = useState(false);
  const [search, setSearch] = useState("");

  const stats = useMemo(() => {
    const total = feedback.length;
    const avg =
      total > 0
        ? (
            feedback.reduce((sum, item) => sum + item.rating, 0) / total
          ).toFixed(1)
        : "—";
    const parents = feedback.filter(
      (f) => f.respondent_role === "parent"
    ).length;
    const students = feedback.filter(
      (f) => f.respondent_role === "student"
    ).length;
    const testimonials = feedback.filter(
      (f) => f.allow_public_testimonial && Boolean(f.testimonial?.trim())
    ).length;

    return { total, avg, parents, students, testimonials };
  }, [feedback]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return feedback.filter((item) => {
      if (roleFilter !== "all" && item.respondent_role !== roleFilter) {
        return false;
      }
      if (
        testimonialsOnly &&
        !(item.allow_public_testimonial && item.testimonial?.trim())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.respondent_name.toLowerCase().includes(q) ||
        (item.favorite_part ?? "").toLowerCase().includes(q) ||
        (item.improvement_suggestion ?? "").toLowerCase().includes(q) ||
        (item.testimonial ?? "").toLowerCase().includes(q)
      );
    });
  }, [feedback, roleFilter, testimonialsOnly, search]);

  return (
    <div className="space-y-6">
      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Responses"
          value={stats.total}
          subtext={
            isPreview
              ? "Fictional preview responses"
              : "End-of-camp survey submissions"
          }
          accent="cyan"
          icon={<Users className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Average Rating"
          value={stats.avg === "—" ? "—" : `${stats.avg} / 5`}
          subtext="Overall family & student satisfaction"
          accent="gold"
          icon={<Star className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Parent / Student Split"
          value={`${stats.parents} / ${stats.students}`}
          subtext="Parents vs. student respondents"
          accent="success"
          icon={<Sparkles className="size-5" aria-hidden="true" />}
        />
        <StatCard
          label="Approved Testimonials"
          value={stats.testimonials}
          subtext="Cleared for future public quotes"
          accent="gold"
          icon={<MessageSquareQuote className="size-5" aria-hidden="true" />}
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-space-800/75 p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${stats.total})` },
              { id: "parent", label: `Parents (${stats.parents})` },
              { id: "student", label: `Students (${stats.students})` },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setRoleFilter(pill.id)}
              aria-pressed={roleFilter === pill.id}
              className={cn(
                "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                roleFilter === pill.id
                  ? "border-gold-400 bg-gold-shine text-space-950"
                  : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
              )}
            >
              {pill.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setTestimonialsOnly((prev) => !prev)}
            aria-pressed={testimonialsOnly}
            className={cn(
              "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              testimonialsOnly
                ? "border-success/60 bg-success/20 text-success"
                : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
            )}
          >
            Public Testimonials Only ({stats.testimonials})
          </button>
        </div>

        <div className="relative w-full md:max-w-xs">
          <label htmlFor="feedback-search" className="sr-only">
            Search feedback responses
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cyan-400"
            aria-hidden="true"
          />
          <Input
            id="feedback-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quotes or suggestions..."
            className="h-10 pl-10 text-sm"
          />
        </div>
      </div>

      {/* Responses Table */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-space-800/60 px-6 py-12 text-center">
          <MessageSquareQuote
            className="size-8 text-gold-400"
            aria-hidden="true"
          />
          <h2 className="type-h3 text-ink-50">No matching feedback yet</h2>
          <p className="max-w-md text-sm text-ink-300">
            End-of-camp survey responses from parents and students will appear
            here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/75">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-space-900/80 text-xs font-semibold tracking-wider text-ink-300 uppercase">
                  <th className="px-4 py-3">Respondent</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Favorite Part &amp; Ideas</th>
                  <th className="px-4 py-3">Testimonial</th>
                  <th className="px-4 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] align-top">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-space-700/40"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-ink-50">
                        {item.respondent_name}
                      </p>
                      <div className="mt-1">
                        <StatusBadge
                          variant={
                            item.respondent_role === "parent" ? "info" : "gold"
                          }
                        >
                          {item.respondent_role === "parent"
                            ? "Parent"
                            : "Student"}
                        </StatusBadge>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <StarRatingDisplay rating={item.rating} />
                    </td>
                    <td className="max-w-md space-y-2 px-4 py-4">
                      {item.favorite_part && (
                        <p className="text-xs leading-relaxed text-ink-50">
                          <span className="font-semibold text-cyan-400">
                            Favorite:{" "}
                          </span>
                          {item.favorite_part}
                        </p>
                      )}
                      {item.improvement_suggestion && (
                        <p className="text-xs leading-relaxed text-ink-300">
                          <span className="font-semibold text-ink-50">
                            Idea:{" "}
                          </span>
                          {item.improvement_suggestion}
                        </p>
                      )}
                    </td>
                    <td className="max-w-sm space-y-2 px-4 py-4">
                      {item.allow_public_testimonial ? (
                        <StatusBadge variant="approved">
                          Testimonial Approved
                        </StatusBadge>
                      ) : (
                        <StatusBadge variant="neutral">
                          Private Only
                        </StatusBadge>
                      )}
                      {item.testimonial && (
                        <blockquote className="text-xs leading-relaxed text-ink-300 italic">
                          &ldquo;{item.testimonial}&rdquo;
                        </blockquote>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs whitespace-nowrap text-ink-300">
                      {formatSubmittedDate(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
