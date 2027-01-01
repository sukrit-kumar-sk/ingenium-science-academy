import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number.")
  .max(25, "Phone number is too long.")
  .refine((val) => {
    const digits = val.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Please enter a valid phone number (at least 7 digits).");

const optionalGoogleEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Google email address is too long.")
  .refine(
    (val) => val === "" || z.string().email().safeParse(val).success,
    "Enter a valid Google email address, or leave this blank."
  )
  .optional()
  .default("");

/**
 * Parent self-service edit of child's non-privileged profile details and
 * emergency contact (PLAN.md §4 Parent dashboard, agents.md §4).
 * Never accepts status, division_id, or auth_user_id.
 */
export const parentUpdateChildInfoSchema = z.object({
  studentId: z.string().uuid("Invalid student ID."),
  school: z
    .string()
    .trim()
    .max(120, "School name must be 120 characters or fewer.")
    .optional()
    .default(""),
  interests: z
    .string()
    .trim()
    .max(500, "Science interests must be 500 characters or fewer.")
    .optional()
    .default(""),
  googleEmail: optionalGoogleEmailSchema,
  photoConsent: z.boolean(),
  emergencyContactName: z
    .string()
    .trim()
    .min(2, "Please enter an emergency contact name.")
    .max(100, "Emergency contact name must be 100 characters or fewer."),
  emergencyContactPhone: phoneSchema,
});

/**
 * Parent self-service password reset for their own child (PLAN.md §2 #27).
 */
export const parentResetChildPasswordSchema = z
  .object({
    studentId: z.string().uuid("Invalid student ID."),
    newPassword: z
      .string()
      .min(6, "Child's password must be at least 6 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Please confirm the new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Those passwords don't match. Please double-check them.",
  });

/**
 * Optional end-of-camp feedback survey for parents & students (PLAN.md §2 #30).
 */
export const feedbackSurveySchema = z.object({
  respondentRole: z.enum(["parent", "student"]),
  studentId: z
    .union([z.string().uuid(), z.literal(""), z.null()])
    .optional()
    .transform((val) => (!val ? null : val)),
  rating: z.coerce
    .number({ error: "Please choose a rating from 1 to 5 stars." })
    .int("Rating must be a whole number.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  favoritePart: z
    .string()
    .trim()
    .max(800, "Please keep this under 800 characters.")
    .optional()
    .default(""),
  improvementSuggestion: z
    .string()
    .trim()
    .max(800, "Please keep this under 800 characters.")
    .optional()
    .default(""),
  testimonial: z
    .string()
    .trim()
    .max(800, "Please keep your testimonial under 800 characters.")
    .optional()
    .default(""),
  allowPublicTestimonial: z.boolean().default(false),
});

export type ParentUpdateChildInfoInput = z.input<
  typeof parentUpdateChildInfoSchema
>;
export type ParentUpdateChildInfoValues = z.output<
  typeof parentUpdateChildInfoSchema
>;

export type ParentResetChildPasswordInput = z.input<
  typeof parentResetChildPasswordSchema
>;
export type ParentResetChildPasswordValues = z.output<
  typeof parentResetChildPasswordSchema
>;

export type FeedbackSurveyInput = z.input<typeof feedbackSurveySchema>;
export type FeedbackSurveyValues = z.output<typeof feedbackSurveySchema>;
