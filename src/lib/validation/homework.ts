import { z } from "zod";

export const HOMEWORK_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const HOMEWORK_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be 500 characters or fewer.")
  .refine((val) => {
    if (val === "") return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid https:// URL, or leave blank.")
  .optional()
  .nullable()
  .transform((val) => {
    const trimmed = val?.trim() ?? "";
    return trimmed === "" ? null : trimmed;
  });

export const quizQuestionSchema = z
  .object({
    id: z.string().trim().min(1, "Question ID is required.").max(64),
    prompt: z
      .string()
      .trim()
      .min(3, "Question prompt must be at least 3 characters.")
      .max(400, "Question prompt must be 400 characters or fewer."),
    options: z
      .array(
        z
          .string()
          .trim()
          .min(1, "Answer choice cannot be empty.")
          .max(200, "Answer choice must be 200 characters or fewer.")
      )
      .min(2, "Provide at least 2 answer choices.")
      .max(6, "Provide at most 6 answer choices."),
    correctIndex: z.coerce
      .number()
      .int("Correct answer index must be an integer.")
      .min(0, "Invalid correct answer index."),
    explanation: z
      .string()
      .trim()
      .max(400, "Explanation must be 400 characters or fewer.")
      .optional()
      .default(""),
  })
  .refine((q) => q.correctIndex < q.options.length, {
    path: ["correctIndex"],
    message: "Correct answer must point to one of the choices.",
  });

export const assignmentUpsertSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  camp_year: z.coerce.number().int().min(2025).max(2100).optional(),
  subject_id: z.coerce.number().int().positive("Select a subject."),
  division_id: z.coerce.number().int().positive("Select a division."),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(140, "Title must be 140 characters or fewer."),
  instructions: z
    .string()
    .trim()
    .min(10, "Instructions must be at least 10 characters.")
    .max(4000, "Instructions must be 4,000 characters or fewer."),
  google_doc_link: optionalHttpsUrlSchema,
  due_at: z
    .union([z.string().trim(), z.null()])
    .optional()
    .refine(
      (val) => !val || !Number.isNaN(Date.parse(val)),
      "Enter a valid due date/time, or leave blank."
    )
    .transform((val) => {
      const trimmed = val?.trim() ?? "";
      return trimmed === "" ? null : trimmed;
    }),
  allow_upload: z.boolean().default(true),
  is_published: z.boolean().default(true),
  quiz: z.array(quizQuestionSchema).max(15).optional().nullable(),
});

export const quizAnswerInputSchema = z.object({
  questionId: z.string().trim().min(1).max(64),
  selectedIndex: z.coerce.number().int().min(0).max(10),
});

export const homeworkSubmitSchema = z.object({
  assignmentId: z.coerce.number().int().positive("Invalid assignment ID."),
  answer: z
    .string()
    .trim()
    .max(5000, "Answer must be 5,000 characters or fewer.")
    .optional()
    .default(""),
  filePath: z
    .string()
    .trim()
    .max(500, "File path is too long.")
    .optional()
    .nullable()
    .transform((val) => {
      const trimmed = val?.trim() ?? "";
      return trimmed === "" ? null : trimmed;
    }),
  quizAnswers: z.array(quizAnswerInputSchema).max(15).optional().default([]),
  submitMode: z.enum(["draft", "submitted"]).default("submitted"),
});

export const gradeSubmissionSchema = z.object({
  submissionId: z.string().uuid("Invalid submission ID."),
  score: z.coerce
    .number({ error: "Enter a score between 0 and 100." })
    .int("Score must be a whole number.")
    .min(0, "Score cannot be negative.")
    .max(100, "Score cannot exceed 100."),
  feedback: z
    .string()
    .trim()
    .min(1, "Please add a short encouraging note for the student.")
    .max(2000, "Feedback must be 2,000 characters or fewer."),
});

export const attendanceToggleSchema = z.object({
  sessionId: z.coerce.number().int().positive("Invalid session ID."),
  studentId: z.string().uuid("Invalid student ID."),
  present: z.boolean(),
});

export const bulkAttendanceSchema = z.object({
  sessionId: z.coerce.number().int().positive("Invalid session ID."),
  studentIds: z
    .array(z.string().uuid("Invalid student ID."))
    .min(1, "No students selected.")
    .max(100, "Too many students in one batch."),
  present: z.boolean(),
});

export const uploadUrlRequestSchema = z.object({
  assignmentId: z.coerce.number().int().positive("Invalid assignment ID."),
  fileName: z
    .string()
    .trim()
    .min(1, "File name is required.")
    .max(180, "File name is too long."),
  mimeType: z.enum(HOMEWORK_ALLOWED_MIME_TYPES, {
    error: "Please upload a JPG, PNG, WebP image, or PDF file.",
  }),
  fileSize: z.coerce
    .number()
    .int()
    .positive("File appears to be empty.")
    .max(
      HOMEWORK_MAX_FILE_BYTES,
      "File must be 10 MB or smaller. Try a smaller photo or PDF."
    ),
});

export type QuizQuestionInput = z.input<typeof quizQuestionSchema>;
export type AssignmentUpsertInput = z.input<typeof assignmentUpsertSchema>;
export type HomeworkSubmitInput = z.input<typeof homeworkSubmitSchema>;
export type GradeSubmissionInput = z.input<typeof gradeSubmissionSchema>;
export type AttendanceToggleInput = z.input<typeof attendanceToggleSchema>;
export type BulkAttendanceInput = z.input<typeof bulkAttendanceSchema>;
export type UploadUrlRequestInput = z.input<typeof uploadUrlRequestSchema>;
