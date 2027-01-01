import type { XpRulesSetting } from "@/types";

export interface StudentXpInputs {
  attendedCount: number;
  submittedCount: number;
  correctQuizAnswers: number;
  badgesEarnedCount: number;
  xpRules: XpRulesSetting;
}

/**
 * Pure XP calculation driven strictly by staff-editable `settings.xp_rules`
 * (TASKS.md J12, agents.md §3).
 */
export function calculateStudentXp(inputs: StudentXpInputs): number {
  const safeAttended = Math.max(0, Math.floor(inputs.attendedCount));
  const safeSubmitted = Math.max(0, Math.floor(inputs.submittedCount));
  const safeQuizCorrect = Math.max(0, Math.floor(inputs.correctQuizAnswers));
  const safeBadges = Math.max(0, Math.floor(inputs.badgesEarnedCount));

  return (
    safeAttended * inputs.xpRules.attendance +
    safeSubmitted * inputs.xpRules.homework_submit +
    safeQuizCorrect * inputs.xpRules.quiz_correct +
    safeBadges * inputs.xpRules.subject_badge
  );
}

export interface BadgeCandidateSubject {
  id: number;
  slug: string;
  title: string;
  dayNumber: number;
}

export interface EligibleSubjectBadge {
  subjectId: number;
  badgeKey: string;
  title: string;
  dayNumber: number;
}

/**
 * Idempotent badge eligibility rule (TASKS.md J12):
 * A student earns a subject badge when they have BOTH attended that subject's
 * live session AND submitted its homework (submitted or reviewed).
 */
export function evaluateEligibleSubjectBadges(params: {
  subjects: readonly BadgeCandidateSubject[];
  attendanceBySubject: ReadonlySet<number>;
  submissionsBySubject: ReadonlySet<number>;
}): EligibleSubjectBadge[] {
  const eligible: EligibleSubjectBadge[] = [];

  for (const subject of params.subjects) {
    if (
      params.attendanceBySubject.has(subject.id) &&
      params.submissionsBySubject.has(subject.id)
    ) {
      eligible.push({
        subjectId: subject.id,
        badgeKey: `subject-${subject.slug}`,
        title: subject.title,
        dayNumber: subject.dayNumber,
      });
    }
  }

  return eligible.sort((a, b) => a.dayNumber - b.dayNumber);
}

/**
 * Checks whether a student has met the staff-configured attendance threshold
 * to unlock the Certificate of Completion PDF.
 */
export function isCertificateEligible(
  attendedCount: number,
  certificateMinAttendance: number
): boolean {
  return attendedCount >= Math.max(1, certificateMinAttendance);
}
