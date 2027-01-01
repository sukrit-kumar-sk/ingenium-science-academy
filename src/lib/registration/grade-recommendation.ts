export interface GradeOption {
  value: number;
  label: string;
  shortLabel: string;
}

export const GRADE_OPTIONS: readonly GradeOption[] = [
  { value: 0, label: "Kindergarten (K)", shortLabel: "K" },
  { value: 1, label: "1st Grade", shortLabel: "1st" },
  { value: 2, label: "2nd Grade", shortLabel: "2nd" },
  { value: 3, label: "3rd Grade", shortLabel: "3rd" },
  { value: 4, label: "4th Grade", shortLabel: "4th" },
  { value: 5, label: "5th Grade", shortLabel: "5th" },
  { value: 6, label: "6th Grade", shortLabel: "6th" },
  { value: 7, label: "7th Grade", shortLabel: "7th" },
  { value: 8, label: "8th Grade", shortLabel: "8th" },
] as const;

export function formatGradeLabel(grade: number): string {
  const match = GRADE_OPTIONS.find((opt) => opt.value === grade);
  if (match) return match.label;
  return grade === 0 ? "Kindergarten (K)" : `Grade ${grade}`;
}

function tokenToGradeNumber(token: string): number | null {
  const cleaned = token.trim().toUpperCase();
  if (cleaned === "K" || cleaned === "KINDERGARTEN") return 0;
  const parsed = Number.parseInt(cleaned, 10);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 12) {
    return null;
  }
  return parsed;
}

/**
 * Parses staff-editable recommended grade labels such as `"Grades K–2"`,
 * `"Grades 3-5"`, `"Grades 6–8"`, `"K to 2"`, or `"Grade 4"`.
 */
export function parseRecommendedGradeRange(
  recommendedGrades: string
): { min: number; max: number } | null {
  const rangeMatch = recommendedGrades.match(
    /\b(K|Kindergarten|\d{1,2})\s*(?:[-–—]|to)\s*(K|Kindergarten|\d{1,2})\b/i
  );
  if (rangeMatch) {
    const min = tokenToGradeNumber(rangeMatch[1] ?? "");
    const max = tokenToGradeNumber(rangeMatch[2] ?? "");
    if (min !== null && max !== null) {
      return { min: Math.min(min, max), max: Math.max(min, max) };
    }
  }

  const singleMatch = recommendedGrades.match(/\b(K|Kindergarten|\d{1,2})\b/i);
  if (singleMatch) {
    const grade = tokenToGradeNumber(singleMatch[1] ?? "");
    if (grade !== null) {
      return { min: grade, max: grade };
    }
  }

  return null;
}

export interface GradeDivisionMatchResult {
  matches: boolean;
  warning: string | null;
}

/**
 * Checks whether a student's grade falls inside a division's recommended range.
 * Always advisory: warns gently on mismatch without ever blocking selection
 * (PLAN.md §2 #4, TASKS.md J7).
 */
export function doesGradeMatchDivision(
  grade: number,
  recommendedGrades: string
): GradeDivisionMatchResult {
  const range = parseRecommendedGradeRange(recommendedGrades);
  if (!range) {
    return { matches: true, warning: null };
  }

  if (grade >= range.min && grade <= range.max) {
    return { matches: true, warning: null };
  }

  return {
    matches: false,
    warning: `Heads up: ${formatGradeLabel(grade)} is outside the recommended range (${recommendedGrades}). You can still pick this division if it's the best fit for your young scientist!`,
  };
}
