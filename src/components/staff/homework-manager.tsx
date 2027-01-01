"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { formatInTimeZone } from "date-fns-tz";
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FilePlus2,
  FileText,
  HelpCircle,
  Keyboard,
  Paperclip,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Button,
  Checkbox,
  Field,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  StatusBadge,
  SubjectPill,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@/components/ui";
import {
  gradeSubmissionAction,
  upsertAssignmentAction,
  type HomeworkAssignmentDetail,
  type StaffSubmissionRecord,
} from "@/lib/homework";
import type {
  StaffDivisionRecord,
  StaffSubjectRecord,
} from "@/lib/staff/preview-data";
import { CAMP_TIMEZONE } from "@/lib/time";
import {
  assignmentUpsertSchema,
  gradeSubmissionSchema,
} from "@/lib/validation";
import type { QuizQuestion } from "@/types";
import { cn } from "@/lib/utils";

export interface HomeworkManagerProps {
  initialAssignments: HomeworkAssignmentDetail[];
  initialSubmissions: StaffSubmissionRecord[];
  divisions: StaffDivisionRecord[];
  subjects: StaffSubjectRecord[];
  campYear: number;
  isPreview: boolean;
}

type StatusFilter = "all" | "submitted" | "reviewed" | "draft";

interface AssignmentDraft {
  id?: number;
  subject_id: string;
  division_id: string;
  title: string;
  instructions: string;
  google_doc_link: string;
  due_at: string;
  allow_upload: boolean;
  is_published: boolean;
  quiz: QuizQuestion[];
}

function isoToEtInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return formatInTimeZone(d, CAMP_TIMEZONE, "yyyy-MM-dd'T'HH:mm");
}

function formatEtShort(iso: string | null): string {
  if (!iso) return "No due date";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return formatInTimeZone(d, CAMP_TIMEZONE, "MMM d · h:mm a 'ET'");
}

function createEmptyQuestion(index: number): QuizQuestion {
  return {
    id: `q-${Date.now()}-${index}`,
    prompt: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
  };
}

function isEditableKeyboardTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
}

export function HomeworkManager({
  initialAssignments,
  initialSubmissions,
  divisions,
  subjects,
  campYear,
  isPreview,
}: HomeworkManagerProps) {
  const [activeTab, setActiveTab] = useState<"builder" | "grading">("builder");
  const [assignments, setAssignments] =
    useState<HomeworkAssignmentDetail[]>(initialAssignments);
  const [submissions, setSubmissions] =
    useState<StaffSubmissionRecord[]>(initialSubmissions);

  // Builder filters & Sheet state
  const [builderDivisionFilter, setBuilderDivisionFilter] =
    useState<string>("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState<AssignmentDraft>({
    subject_id: String(subjects[0]?.id ?? 1),
    division_id: String(divisions[0]?.id ?? 1),
    title: "",
    instructions: "",
    google_doc_link: "",
    due_at: "",
    allow_upload: true,
    is_published: true,
    quiz: [],
  });
  const [assignmentErrors, setAssignmentErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [isSavingAssignment, startSaveAssignmentTransition] = useTransition();

  // Grading tab filters & split-view state
  const [gradeDivisionFilter, setGradeDivisionFilter] = useState<string>("all");
  const [gradeStatusFilter, setGradeStatusFilter] =
    useState<StatusFilter>("submitted");
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<
    string | null
  >(
    initialSubmissions.find((s) => s.status === "submitted")?.id ??
      initialSubmissions[0]?.id ??
      null
  );
  const [gradeScore, setGradeScore] = useState<string>("");
  const [gradeFeedback, setGradeFeedback] = useState<string>("");
  const [gradeErrors, setGradeErrors] = useState<
    Record<string, string | undefined>
  >({});
  const [isSavingGrade, startSaveGradeTransition] = useTransition();

  const needsGradingCount = useMemo(
    () => submissions.filter((s) => s.status === "submitted").length,
    [submissions]
  );

  const filteredAssignments = useMemo(() => {
    return assignments
      .filter((a) =>
        builderDivisionFilter === "all"
          ? true
          : String(a.divisionId) === builderDivisionFilter
      )
      .sort((a, b) => a.dayNumber - b.dayNumber || a.divisionId - b.divisionId);
  }, [assignments, builderDivisionFilter]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      if (
        gradeDivisionFilter !== "all" &&
        String(sub.divisionId) !== gradeDivisionFilter
      ) {
        return false;
      }
      if (gradeStatusFilter !== "all" && sub.status !== gradeStatusFilter) {
        return false;
      }
      return true;
    });
  }, [submissions, gradeDivisionFilter, gradeStatusFilter]);

  const selectedSubmission = useMemo(() => {
    return (
      filteredSubmissions.find((s) => s.id === selectedSubmissionId) ??
      filteredSubmissions[0] ??
      null
    );
  }, [filteredSubmissions, selectedSubmissionId]);

  // Select helper also populates score & feedback cleanly (no cascading effect)
  const selectSubmission = (sub: StaffSubmissionRecord) => {
    setSelectedSubmissionId(sub.id);
    setGradeScore(sub.score !== null ? String(sub.score) : "");
    setGradeFeedback(sub.feedback ?? "");
    setGradeErrors({});
  };

  // Seed initial grading inputs when user first enters grading tab
  const handleTabChange = (next: string) => {
    const tab = next === "grading" ? "grading" : "builder";
    setActiveTab(tab);
    if (tab === "grading" && selectedSubmission) {
      setGradeScore(
        selectedSubmission.score !== null
          ? String(selectedSubmission.score)
          : ""
      );
      setGradeFeedback(selectedSubmission.feedback ?? "");
    }
  };

  // Keyboard shortcuts J (next) / K (prev) inside Split-View Grading tab
  useEffect(() => {
    if (activeTab !== "grading" || filteredSubmissions.length === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableKeyboardTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key !== "j" && key !== "k") return;

      const currentIndex = filteredSubmissions.findIndex(
        (s) => s.id === (selectedSubmission?.id ?? null)
      );
      if (currentIndex === -1) return;

      event.preventDefault();
      const nextIndex =
        key === "j"
          ? Math.min(filteredSubmissions.length - 1, currentIndex + 1)
          : Math.max(0, currentIndex - 1);

      const nextSub = filteredSubmissions[nextIndex];
      if (nextSub) {
        setSelectedSubmissionId(nextSub.id);
        setGradeScore(nextSub.score !== null ? String(nextSub.score) : "");
        setGradeFeedback(nextSub.feedback ?? "");
        setGradeErrors({});
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, filteredSubmissions, selectedSubmission?.id]);

  // --- Assignment Builder Handlers ---
  const openCreateAssignment = () => {
    setDraft({
      subject_id: String(subjects[0]?.id ?? 1),
      division_id:
        builderDivisionFilter !== "all"
          ? builderDivisionFilter
          : String(divisions[0]?.id ?? 1),
      title: "",
      instructions: "",
      google_doc_link: "",
      due_at: "",
      allow_upload: true,
      is_published: true,
      quiz: [],
    });
    setAssignmentErrors({});
    setSheetOpen(true);
  };

  const openEditAssignment = (assignment: HomeworkAssignmentDetail) => {
    setDraft({
      id: assignment.id,
      subject_id: String(assignment.subjectId),
      division_id: String(assignment.divisionId),
      title: assignment.title,
      instructions: assignment.instructions,
      google_doc_link: assignment.googleDocLink ?? "",
      due_at: isoToEtInput(assignment.dueAt),
      allow_upload: assignment.allowUpload,
      is_published: assignment.isPublished,
      quiz: assignment.quiz.map((q) => ({ ...q, options: [...q.options] })),
    });
    setAssignmentErrors({});
    setSheetOpen(true);
  };

  const addQuizQuestion = () => {
    setDraft((prev) => ({
      ...prev,
      quiz: [...prev.quiz, createEmptyQuestion(prev.quiz.length + 1)],
    }));
  };

  const updateQuizQuestion = (qIndex: number, patch: Partial<QuizQuestion>) => {
    setDraft((prev) => ({
      ...prev,
      quiz: prev.quiz.map((q, idx) =>
        idx === qIndex ? { ...q, ...patch } : q
      ),
    }));
  };

  const updateQuizOption = (
    qIndex: number,
    optIndex: number,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      quiz: prev.quiz.map((q, idx) => {
        if (idx !== qIndex) return q;
        const nextOptions = [...q.options];
        nextOptions[optIndex] = value;
        return { ...q, options: nextOptions };
      }),
    }));
  };

  const removeQuizQuestion = (qIndex: number) => {
    setDraft((prev) => ({
      ...prev,
      quiz: prev.quiz.filter((_, idx) => idx !== qIndex),
    }));
  };

  const handleSaveAssignment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAssignmentErrors({});

    const cleanedQuiz = draft.quiz.map((q) => ({
      ...q,
      options: q.options.map((opt) => opt.trim()),
    }));

    const rawInput = {
      id: draft.id,
      camp_year: campYear,
      subject_id: Number(draft.subject_id),
      division_id: Number(draft.division_id),
      title: draft.title,
      instructions: draft.instructions,
      google_doc_link: draft.google_doc_link,
      due_at: draft.due_at.trim() ? `${draft.due_at.trim()}:00-04:00` : null,
      allow_upload: draft.allow_upload,
      is_published: draft.is_published,
      quiz: cleanedQuiz.length > 0 ? cleanedQuiz : null,
    };

    const parsed = assignmentUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setAssignmentErrors(nextErrors);
      toast.error("Please fix the highlighted assignment or quiz fields.");
      return;
    }

    const subject = subjects.find((s) => s.id === parsed.data.subject_id);
    const division = divisions.find((d) => d.id === parsed.data.division_id);
    const previous = assignments;
    const optimisticId = draft.id ?? Date.now();

    const optimisticRecord: HomeworkAssignmentDetail = {
      id: optimisticId,
      subjectId: parsed.data.subject_id,
      dayNumber: subject?.day_number ?? 1,
      date: subject?.date ?? "",
      week: subject?.week ?? 1,
      subjectTitle: subject?.title ?? "Science",
      subjectSlug: subject?.slug ?? "science",
      accentColor: subject?.accent_color ?? "#38D6F5",
      iconName: subject?.icon_name ?? "Sparkles",
      imageUrl: subject?.image_url ?? null,
      teacherName: "Instructor",
      divisionId: parsed.data.division_id,
      divisionName: division?.name ?? "Division",
      title: parsed.data.title,
      instructions: parsed.data.instructions,
      googleDocLink: parsed.data.google_doc_link,
      dueAt: parsed.data.due_at,
      allowUpload: parsed.data.allow_upload,
      isPublished: parsed.data.is_published,
      quiz: parsed.data.quiz ?? [],
    };

    setAssignments((prev) =>
      draft.id
        ? prev.map((a) =>
            a.id === draft.id ? { ...a, ...optimisticRecord } : a
          )
        : [...prev, optimisticRecord]
    );
    setSheetOpen(false);

    startSaveAssignmentTransition(async () => {
      const res = await upsertAssignmentAction(rawInput);
      if (!res.ok) {
        setAssignments(previous);
        if (res.fieldErrors) setAssignmentErrors(res.fieldErrors);
        setSheetOpen(true);
        toast.error(res.error);
        return;
      }
      if (res.data?.id && res.data.id !== optimisticId) {
        setAssignments((prev) =>
          prev.map((a) =>
            a.id === optimisticId ? { ...a, id: res.data!.id! } : a
          )
        );
      }
      toast.success(res.message);
    });
  };

  // --- Grading Handler ---
  const handleSaveGrade = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedSubmission) return;
    setGradeErrors({});

    const rawInput = {
      submissionId: selectedSubmission.id,
      score: gradeScore === "" ? NaN : Number(gradeScore),
      feedback: gradeFeedback,
    };

    const parsed = gradeSubmissionSchema.safeParse(rawInput);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setGradeErrors(nextErrors);
      toast.error("Please enter a score (0–100) and feedback message.");
      return;
    }

    const targetId = selectedSubmission.id;
    const previous = submissions;
    const reviewedAt = new Date().toISOString();

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              score: parsed.data.score,
              feedback: parsed.data.feedback,
              status: "reviewed",
              reviewedAt,
            }
          : s
      )
    );

    startSaveGradeTransition(async () => {
      const res = await gradeSubmissionAction(rawInput);
      if (!res.ok) {
        setSubmissions(previous);
        if (res.fieldErrors) setGradeErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message);
    });
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList aria-label="Homework views">
            <TabsTrigger value="builder">
              <FilePlus2 className="size-4" aria-hidden="true" />
              <span>Assignments Builder</span>
              <span className="ml-0.5 rounded-full bg-space-950/35 px-1.5 py-0.5 text-[11px] font-semibold">
                {assignments.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="grading">
              <ClipboardCheck className="size-4" aria-hidden="true" />
              <span>Split-View Grading</span>
              {needsGradingCount > 0 && (
                <span
                  className={cn(
                    "ml-0.5 rounded-full border px-1.5 py-0.5 text-[11px] font-semibold",
                    activeTab === "grading"
                      ? "border-space-950/30 bg-space-950/20 text-space-950"
                      : "border-warning/30 bg-warning/20 text-warning"
                  )}
                >
                  {needsGradingCount} Needs Grading
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {activeTab === "builder" ? (
            <Button
              variant="primary"
              size="sm"
              leadingIcon={<Plus className="size-4" aria-hidden="true" />}
              onClick={openCreateAssignment}
            >
              New Assignment
            </Button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-space-800/75 px-3 py-2 text-xs text-ink-300">
              <Keyboard className="size-4 text-cyan-400" aria-hidden="true" />
              <span>
                Press{" "}
                <kbd className="rounded bg-space-950 px-1.5 py-0.5 font-mono text-ink-50">
                  J
                </kbd>{" "}
                /{" "}
                <kbd className="rounded bg-space-950 px-1.5 py-0.5 font-mono text-ink-50">
                  K
                </kbd>{" "}
                for next / previous
              </span>
            </div>
          )}
        </div>

        {/* ===============================================================
            TAB 1 — ASSIGNMENTS BUILDER
        =============================================================== */}
        <TabsContent value="builder" className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-space-800/75 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBuilderDivisionFilter("all")}
                aria-pressed={builderDivisionFilter === "all"}
                className={cn(
                  "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  builderDivisionFilter === "all"
                    ? "border-gold-400 bg-gold-shine text-space-950"
                    : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
                )}
              >
                All Divisions ({assignments.length})
              </button>
              {divisions.map((div) => (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => setBuilderDivisionFilter(String(div.id))}
                  aria-pressed={builderDivisionFilter === String(div.id)}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    builderDivisionFilter === String(div.id)
                      ? "border-gold-400 bg-gold-shine text-space-950"
                      : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
                  )}
                >
                  {div.name}
                </button>
              ))}
            </div>
            {isPreview && (
              <span className="text-xs text-ink-300">
                Changes save optimistically in preview mode.
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-space-800/75">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-space-900/80 text-xs font-semibold tracking-wider text-ink-300 uppercase">
                    <th className="px-4 py-3">Day &amp; Subject</th>
                    <th className="px-4 py-3">Division</th>
                    <th className="px-4 py-3">Assignment</th>
                    <th className="px-4 py-3">Features</th>
                    <th className="px-4 py-3">Due (ET)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredAssignments.map((assignment) => (
                    <tr
                      key={assignment.id}
                      className="transition-colors hover:bg-space-700/40"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <SubjectPill accentColor={assignment.accentColor}>
                          Day {assignment.dayNumber} · {assignment.subjectTitle}
                        </SubjectPill>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-ink-300">
                        {assignment.divisionName}
                      </td>
                      <td className="max-w-xs px-4 py-3">
                        <p className="truncate font-semibold text-ink-50">
                          {assignment.title}
                        </p>
                        <p className="line-clamp-1 text-xs text-ink-300">
                          {assignment.instructions}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                          {assignment.quiz.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/15 px-2 py-0.5 text-cyan-400">
                              <HelpCircle
                                className="size-3"
                                aria-hidden="true"
                              />
                              {assignment.quiz.length} Qs
                            </span>
                          )}
                          {assignment.allowUpload && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/15 px-2 py-0.5 text-gold-400">
                              <Upload className="size-3" aria-hidden="true" />
                              Upload
                            </span>
                          )}
                          {assignment.googleDocLink && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-ink-300">
                              <ExternalLink
                                className="size-3"
                                aria-hidden="true"
                              />
                              Doc
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap text-ink-300">
                        {formatEtShort(assignment.dueAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {assignment.isPublished ? (
                          <StatusBadge variant="approved">
                            Published
                          </StatusBadge>
                        ) : (
                          <StatusBadge variant="neutral">Draft</StatusBadge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Edit ${assignment.title}`}
                          onClick={() => openEditAssignment(assignment)}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* ===============================================================
            TAB 2 — SPLIT-VIEW GRADING
        =============================================================== */}
        <TabsContent value="grading" className="mt-5 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-space-800/75 p-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  {
                    id: "submitted",
                    label: `Needs Grading (${needsGradingCount})`,
                  },
                  { id: "reviewed", label: "Reviewed" },
                  { id: "all", label: `All (${submissions.length})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setGradeStatusFilter(pill.id)}
                  aria-pressed={gradeStatusFilter === pill.id}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    gradeStatusFilter === pill.id
                      ? "border-gold-400 bg-gold-shine text-space-950"
                      : "border-white/10 bg-space-900/70 text-ink-300 hover:border-cyan-400/40 hover:text-ink-50"
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-52">
              <Select
                value={gradeDivisionFilter}
                onValueChange={setGradeDivisionFilter}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="All Divisions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Divisions</SelectItem>
                  {divisions.map((div) => (
                    <SelectItem key={div.id} value={String(div.id)}>
                      {div.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-space-800/60 px-6 py-12 text-center">
              <CheckCircle2
                className="size-8 text-success"
                aria-hidden="true"
              />
              <h2 className="type-h3 text-ink-50">
                No submissions in this queue
              </h2>
              <p className="max-w-md text-sm text-ink-300">
                Switch filters above to view reviewed homework or other
                divisions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              {/* Left Column: Submission List */}
              <div className="max-h-[680px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-4">
                {filteredSubmissions.map((sub) => {
                  const isSelected = selectedSubmission?.id === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSubmission(sub)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full cursor-pointer flex-col gap-2 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400",
                        isSelected
                          ? "border-gold-400 bg-space-800/95 shadow-[0_0_20px_rgba(245,185,53,0.18)]"
                          : "border-white/10 bg-space-800/65 hover:border-cyan-400/40"
                      )}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-bold text-ink-50">
                            {sub.studentName}
                          </p>
                          <p className="truncate text-xs text-ink-300">
                            {sub.divisionName} · Day {sub.dayNumber}
                          </p>
                        </div>
                        <StatusBadge
                          variant={
                            sub.status === "reviewed"
                              ? "approved"
                              : sub.status === "submitted"
                                ? "pending"
                                : "neutral"
                          }
                        >
                          {sub.status === "submitted"
                            ? "Needs Grading"
                            : sub.status === "reviewed"
                              ? `${sub.score ?? "—"}/100`
                              : "Draft"}
                        </StatusBadge>
                      </div>

                      <p className="line-clamp-1 text-xs font-medium text-cyan-400">
                        {sub.assignmentTitle}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-300">
                        {sub.quizScore !== null && (
                          <span>
                            Quiz: {sub.quizScore}/{sub.quizQuestions.length}
                          </span>
                        )}
                        {sub.filePath && (
                          <span className="inline-flex items-center gap-1 text-gold-400">
                            <Paperclip className="size-3" aria-hidden="true" />
                            Attachment
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Submission Preview & Feedback Form */}
              {selectedSubmission && (
                <div className="space-y-5 rounded-2xl border border-white/10 bg-space-800/80 p-5 sm:p-6 lg:col-span-8">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="space-y-1">
                      <SubjectPill accentColor={selectedSubmission.accentColor}>
                        Day {selectedSubmission.dayNumber} ·{" "}
                        {selectedSubmission.subjectTitle}
                      </SubjectPill>
                      <h2 className="font-heading text-xl font-bold text-ink-50">
                        {selectedSubmission.studentName}
                      </h2>
                      <p className="text-xs text-ink-300">
                        {selectedSubmission.assignmentTitle} ·{" "}
                        {selectedSubmission.divisionName} · Submitted{" "}
                        {formatEtShort(selectedSubmission.submittedAt)}
                      </p>
                    </div>
                    <StatusBadge
                      variant={
                        selectedSubmission.status === "reviewed"
                          ? "approved"
                          : "pending"
                      }
                    >
                      {selectedSubmission.status === "reviewed"
                        ? "Reviewed"
                        : "Needs Grading"}
                    </StatusBadge>
                  </div>

                  {/* Student Written Answer */}
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                      <FileText className="size-3.5" aria-hidden="true" />
                      Student Response
                    </h3>
                    <div className="rounded-xl border border-white/10 bg-space-900/70 p-4 text-sm leading-relaxed whitespace-pre-wrap text-ink-50">
                      {selectedSubmission.answer || "No written text provided."}
                    </div>
                  </div>

                  {/* Quiz Answers Breakdown */}
                  {selectedSubmission.quizQuestions.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-gold-400 uppercase">
                        <span>Auto-Graded Quiz</span>
                        <span className="rounded-full bg-gold-500/15 px-2 py-0.5 text-gold-400">
                          {selectedSubmission.quizScore ?? 0} /{" "}
                          {selectedSubmission.quizQuestions.length}
                        </span>
                      </h3>
                      <div className="space-y-2">
                        {selectedSubmission.quizQuestions.map((q) => {
                          const submittedAns =
                            selectedSubmission.quizAnswers.find(
                              (a) => a.questionId === q.id
                            );
                          const isCorrect =
                            submittedAns?.selectedIndex === q.correctIndex;
                          const chosenLabel =
                            submittedAns !== undefined
                              ? (q.options[submittedAns.selectedIndex] ?? "—")
                              : "No answer";
                          return (
                            <div
                              key={q.id}
                              className="flex flex-col gap-1 rounded-xl border border-white/8 bg-space-900/55 px-3.5 py-2.5 text-xs"
                            >
                              <p className="font-semibold text-ink-50">
                                {q.prompt}
                              </p>
                              <p
                                className={
                                  isCorrect ? "text-success" : "text-danger"
                                }
                              >
                                Student picked: {chosenLabel}{" "}
                                {isCorrect
                                  ? "✔"
                                  : `(Correct: ${q.options[q.correctIndex]})`}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Signed-URL Attachment Preview */}
                  {selectedSubmission.filePath && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-400/25 bg-cyan-400/8 px-4 py-3 text-xs">
                      <div className="flex items-center gap-2 text-ink-50">
                        <Paperclip
                          className="size-4 text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>Private uploaded work (signed URL)</span>
                      </div>
                      {selectedSubmission.fileSignedUrl ? (
                        <Button variant="secondary" size="sm" asChild>
                          <a
                            href={selectedSubmission.fileSignedUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open Attachment
                          </a>
                        </Button>
                      ) : (
                        <span className="text-ink-300">
                          {isPreview
                            ? "Preview file stub (signed URLs active in live Supabase)"
                            : "Signed URL expired — refresh page"}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Grading Form */}
                  <form
                    onSubmit={handleSaveGrade}
                    noValidate
                    className="space-y-4 border-t border-white/10 pt-5"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                      <Field
                        id="grade-score"
                        label="Score (0–100)"
                        required
                        error={gradeErrors.score}
                      >
                        <Input
                          id="grade-score"
                          type="number"
                          min={0}
                          max={100}
                          value={gradeScore}
                          onChange={(e) => setGradeScore(e.target.value)}
                          placeholder="e.g., 95"
                          error={Boolean(gradeErrors.score)}
                        />
                      </Field>

                      <Field
                        id="grade-feedback"
                        label="Encouraging Instructor Feedback"
                        required
                        error={gradeErrors.feedback}
                        className="sm:col-span-3"
                      >
                        <Textarea
                          id="grade-feedback"
                          rows={3}
                          value={gradeFeedback}
                          onChange={(e) => setGradeFeedback(e.target.value)}
                          placeholder="Celebrate what they noticed and add a fun follow-up question..."
                          error={Boolean(gradeErrors.feedback)}
                        />
                      </Field>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        loading={isSavingGrade}
                        leadingIcon={
                          <Save className="size-4" aria-hidden="true" />
                        }
                      >
                        Save Review
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* =================================================================
          ASSIGNMENT + QUIZ BUILDER SLIDE-OVER SHEET
      ================================================================= */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="flex h-full w-[min(100vw-1rem,560px)] flex-col overflow-hidden"
        >
          <SheetHeader>
            <SheetTitle>
              {draft.id ? "Edit Assignment" : "New Homework Assignment"}
            </SheetTitle>
            <SheetDescription>
              Configure instructions, upload options, and an optional
              auto-graded multiple-choice quiz.
            </SheetDescription>
          </SheetHeader>

          <form
            id="assignment-builder-form"
            onSubmit={handleSaveAssignment}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="hw-subject"
                label="Subject / Day"
                required
                error={assignmentErrors.subject_id}
              >
                <Select
                  value={draft.subject_id}
                  onValueChange={(value) =>
                    setDraft((prev) => ({ ...prev, subject_id: value }))
                  }
                >
                  <SelectTrigger id="hw-subject">
                    <SelectValue placeholder="Choose subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((sub) => (
                      <SelectItem key={sub.id} value={String(sub.id)}>
                        Day {sub.day_number} · {sub.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field
                id="hw-division"
                label="Division"
                required
                error={assignmentErrors.division_id}
              >
                <Select
                  value={draft.division_id}
                  onValueChange={(value) =>
                    setDraft((prev) => ({ ...prev, division_id: value }))
                  }
                >
                  <SelectTrigger id="hw-division">
                    <SelectValue placeholder="Choose division" />
                  </SelectTrigger>
                  <SelectContent>
                    {divisions.map((div) => (
                      <SelectItem key={div.id} value={String(div.id)}>
                        {div.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field
              id="hw-title"
              label="Mission Title"
              required
              error={assignmentErrors.title}
            >
              <Input
                id="hw-title"
                value={draft.title}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Design a Mars Habitat"
                error={Boolean(assignmentErrors.title)}
              />
            </Field>

            <Field
              id="hw-instructions"
              label="Instructions"
              required
              error={assignmentErrors.instructions}
            >
              <Textarea
                id="hw-instructions"
                rows={4}
                value={draft.instructions}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    instructions: e.target.value,
                  }))
                }
                placeholder="Write clear, friendly instructions for students..."
                error={Boolean(assignmentErrors.instructions)}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="hw-doc-link"
                label="Google Doc Link (Optional)"
                error={assignmentErrors.google_doc_link}
              >
                <Input
                  id="hw-doc-link"
                  type="url"
                  value={draft.google_doc_link}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      google_doc_link: e.target.value,
                    }))
                  }
                  placeholder="https://docs.google.com/..."
                  error={Boolean(assignmentErrors.google_doc_link)}
                />
              </Field>

              <Field
                id="hw-due-at"
                label="Due Date & Time (ET)"
                error={assignmentErrors.due_at}
              >
                <Input
                  id="hw-due-at"
                  type="datetime-local"
                  value={draft.due_at}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, due_at: e.target.value }))
                  }
                  error={Boolean(assignmentErrors.due_at)}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-space-800/60 p-3.5 sm:grid-cols-2">
              <Checkbox
                id="hw-allow-upload"
                checked={draft.allow_upload}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({
                    ...prev,
                    allow_upload: checked === true,
                  }))
                }
                label="Allow photo / PDF upload"
              />
              <Checkbox
                id="hw-published"
                checked={draft.is_published}
                onCheckedChange={(checked) =>
                  setDraft((prev) => ({
                    ...prev,
                    is_published: checked === true,
                  }))
                }
                label="Published to students"
              />
            </div>

            {/* Dynamic Multiple-Choice Quiz Builder */}
            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-sm font-bold text-ink-50">
                    Optional Auto-Graded Quiz ({draft.quiz.length})
                  </h3>
                  <p className="text-xs text-ink-300">
                    Students answer one question at a time with instant
                    feedback.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leadingIcon={<Plus className="size-3.5" aria-hidden="true" />}
                  onClick={addQuizQuestion}
                >
                  Add Question
                </Button>
              </div>

              {draft.quiz.map((question, qIndex) => (
                <div
                  key={question.id}
                  className="space-y-3 rounded-xl border border-white/10 bg-space-800/75 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                      Question {qIndex + 1}
                    </span>
                    <Button
                      type="button"
                      variant="danger"
                      size="icon-sm"
                      aria-label={`Remove question ${qIndex + 1}`}
                      onClick={() => removeQuizQuestion(qIndex)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <Input
                    value={question.prompt}
                    onChange={(e) =>
                      updateQuizQuestion(qIndex, { prompt: e.target.value })
                    }
                    placeholder="Enter question prompt..."
                  />

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {question.options.map((opt, optIndex) => (
                      <div key={optIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={question.correctIndex === optIndex}
                          onChange={() =>
                            updateQuizQuestion(qIndex, {
                              correctIndex: optIndex,
                            })
                          }
                          aria-label={`Mark choice ${optIndex + 1} correct`}
                          className="size-4 accent-gold-500"
                        />
                        <Input
                          value={opt}
                          onChange={(e) =>
                            updateQuizOption(qIndex, optIndex, e.target.value)
                          }
                          placeholder={`Choice ${optIndex + 1}`}
                          className="h-9 text-xs"
                        />
                      </div>
                    ))}
                  </div>

                  <Input
                    value={question.explanation}
                    onChange={(e) =>
                      updateQuizQuestion(qIndex, {
                        explanation: e.target.value,
                      })
                    }
                    placeholder="Short explanation shown after answering..."
                    className="h-9 text-xs"
                  />
                </div>
              ))}
            </div>
          </form>

          <SheetFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSheetOpen(false)}
              disabled={isSavingAssignment}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="assignment-builder-form"
              variant="primary"
              size="sm"
              loading={isSavingAssignment}
            >
              {draft.id ? "Save Assignment" : "Create Assignment"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
