export interface ParsedTeacherName {
  displayName: string;
  isPlaceholder: boolean;
}

const PLACEHOLDER_TAG_PATTERN = /\s*\(placeholder\)\s*/gi;

/**
 * Strips any `(Placeholder)` marker from a teacher's name while flagging it
 * so `/`, `/about`, and `/curriculum` render a consistent placeholder label
 * until staff replace placeholder profiles in `/staff/teachers`.
 */
export function parseTeacherName(rawName: string): ParsedTeacherName {
  const isPlaceholder = /\(placeholder\)/i.test(rawName);
  const displayName =
    rawName.replace(PLACEHOLDER_TAG_PATTERN, " ").trim() || rawName;
  return { displayName, isPlaceholder };
}

export function TeacherPlaceholderBadge({
  className = "",
}: {
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border border-white/15 bg-space-900/80 px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-ink-300 uppercase ${className}`}
    >
      Placeholder
    </span>
  );
}
