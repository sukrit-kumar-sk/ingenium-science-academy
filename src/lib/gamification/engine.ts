import type { XpRulesSetting } from "@/types";

export interface StudentXpInputs {
  attendedCount: number;
  submittedCount: number;
  correctQuizAnswers: number;
  badgesEarnedCount: number;
  xpRules: XpRulesSetting;
}

/**
 * Pure XP calculation driven strictly by staff-editable `settings.xp_rules`.
 * Retained for backward compatibility with legacy DB schema & helpers.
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
 * Idempotent attendance-based subject milestone rule.
 * Since homework, quizzes, and assignments live on Google Classroom, a student
 * qualifies for a subject milestone badge simply by attending that subject's
 * live session. `submissionsBySubject` is kept optional for caller compatibility.
 */
export function evaluateEligibleSubjectBadges(params: {
  subjects: readonly BadgeCandidateSubject[];
  attendanceBySubject: ReadonlySet<number>;
  submissionsBySubject?: ReadonlySet<number>;
}): EligibleSubjectBadge[] {
  const eligible: EligibleSubjectBadge[] = [];

  for (const subject of params.subjects) {
    if (params.attendanceBySubject.has(subject.id)) {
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
 * (default: 8 of 10 live sessions) to unlock the Certificate of Completion PDF.
 * Certificate eligibility is based solely on live session attendance.
 */
export function isCertificateEligible(
  attendedCount: number,
  certificateMinAttendance: number
): boolean {
  return attendedCount >= Math.max(1, certificateMinAttendance);
}
