import { z } from "zod";

const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;
const hexColorRegex = /^#[0-9a-fA-F]{6}$/;
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

const optionalRelativeOrHttpsUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be 500 characters or fewer.")
  .refine((val) => {
    if (val === "") return true;
    if (val.startsWith("/") && !val.startsWith("//")) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a relative path (e.g. /images/...) or a valid https:// URL, or leave blank.")
  .optional()
  .nullable()
  .transform((val) => {
    const trimmed = val?.trim() ?? "";
    return trimmed === "" ? null : trimmed;
  });

const optionalTrimmedText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .nullable()
    .transform((val) => {
      const trimmed = val?.trim() ?? "";
      return trimmed === "" ? null : trimmed;
    });

export const registrationStatusEnum = z.enum([
  "pending",
  "approved",
  "waitlist",
  "rejected",
]);

export const updateRegistrationStatusSchema = z.object({
  studentIds: z
    .array(z.string().uuid("Invalid student ID."))
    .min(1, "Select at least one registration.")
    .max(100, "You can update up to 100 registrations at once."),
  status: registrationStatusEnum,
});

export const resetStudentPasswordSchema = z
  .object({
    studentId: z.string().uuid("Invalid student ID."),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Please confirm the new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Those passwords don't match.",
  });

export const subjectUpsertSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  camp_year: z.coerce.number().int().min(2025).max(2100).optional(),
  day_number: z.coerce
    .number()
    .int("Day number must be a whole number.")
    .min(1, "Day number must be between 1 and 10.")
    .max(10, "Day number must be between 1 and 10."),
  date: z
    .string()
    .trim()
    .regex(dateOnlyRegex, "Date must use YYYY-MM-DD format."),
  week: z.coerce
    .number()
    .int()
    .refine(
      (val) => val === 1 || val === 2,
      "Week must be 1 (Discover) or 2 (Apply)."
    ),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(100, "Title must be 100 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters.")
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(
      slugRegex,
      "Slug can only use lowercase letters, numbers, and hyphens."
    ),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(600, "Description must be 600 characters or fewer."),
  real_world_application: z
    .string()
    .trim()
    .min(10, "Real-world application must be at least 10 characters.")
    .max(600, "Real-world application must be 600 characters or fewer."),
  teacher_id: z
    .union([z.string().uuid(), z.literal(""), z.null()])
    .optional()
    .transform((val) => (!val ? null : val)),
  accent_color: z
    .string()
    .trim()
    .regex(
      hexColorRegex,
      "Accent color must be a 6-digit hex code (e.g. #38D6F5)."
    ),
  icon_name: z
    .string()
    .trim()
    .min(1, "Icon name is required.")
    .max(60, "Icon name is too long."),
  image_url: optionalRelativeOrHttpsUrlSchema,
  paired_subject_id: z
    .union([z.coerce.number().int().positive(), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
});

export const deleteSubjectSchema = z.object({
  id: z.coerce.number().int().positive("Invalid subject ID."),
});

export const reorderSubjectsSchema = z.object({
  orderedIds: z
    .array(z.coerce.number().int().positive("Invalid subject ID."))
    .min(1, "Provide at least one subject ID.")
    .max(20, "Too many subject IDs."),
});

export const sessionUpsertSchema = z
  .object({
    id: z.coerce.number().int().positive().optional(),
    camp_year: z.coerce.number().int().min(2025).max(2100).optional(),
    subject_id: z.coerce.number().int().positive("Select a subject."),
    division_id: z.coerce.number().int().positive("Select a division."),
    starts_at: z
      .string()
      .trim()
      .refine(
        (val) => !Number.isNaN(Date.parse(val)),
        "Enter a valid start date and time."
      ),
    ends_at: z
      .string()
      .trim()
      .refine(
        (val) => !Number.isNaN(Date.parse(val)),
        "Enter a valid end date and time."
      ),
    agenda: optionalTrimmedText(600),
    meet_link: optionalHttpsUrlSchema,
    classroom_link: optionalHttpsUrlSchema,
    recording_link: optionalHttpsUrlSchema,
  })
  .refine((data) => Date.parse(data.ends_at) > Date.parse(data.starts_at), {
    path: ["ends_at"],
    message: "End time must be after start time.",
  });

export const teacherUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  camp_year: z.coerce.number().int().min(2025).max(2100).optional(),
  name: z
    .string()
    .trim()
    .min(2, "Instructor name must be at least 2 characters.")
    .max(100, "Instructor name must be 100 characters or fewer."),
  role_title: z
    .string()
    .trim()
    .min(2, "Role title must be at least 2 characters.")
    .max(120, "Role title must be 120 characters or fewer."),
  bio: z
    .string()
    .trim()
    .min(10, "Bio must be at least 10 characters.")
    .max(800, "Bio must be 800 characters or fewer."),
  fun_fact: optionalTrimmedText(300),
  photo_url: optionalRelativeOrHttpsUrlSchema,
  sort_order: z.coerce.number().int().min(0).max(100).default(0),
  is_active: z.boolean().default(true),
});

export const deleteTeacherSchema = z.object({
  id: z.string().uuid("Invalid teacher ID."),
});

export const announcementUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  camp_year: z.coerce.number().int().min(2025).max(2100).optional(),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters.")
    .max(1000, "Message must be 1,000 characters or fewer."),
  division_id: z
    .union([z.coerce.number().int().positive(), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
  action_label: optionalTrimmedText(60),
  action_href: optionalRelativeOrHttpsUrlSchema,
  active: z.boolean().default(true),
  expires_at: z
    .union([z.string().trim(), z.null()])
    .optional()
    .refine(
      (val) => !val || !Number.isNaN(Date.parse(val)),
      "Enter a valid expiration date/time, or leave blank."
    )
    .transform((val) => {
      const trimmed = val?.trim() ?? "";
      return trimmed === "" ? null : trimmed;
    }),
});

export const deleteAnnouncementSchema = z.object({
  id: z.string().uuid("Invalid announcement ID."),
});

export const markMessageReadSchema = z.object({
  id: z.string().uuid("Invalid message ID."),
  is_read: z.boolean(),
});

export const divisionUpdateSchema = z.object({
  id: z.coerce.number().int().positive("Invalid division ID."),
  name: z
    .string()
    .trim()
    .min(2, "Division name must be at least 2 characters.")
    .max(80, "Division name must be 80 characters or fewer."),
  recommended_grades: z
    .string()
    .trim()
    .min(2, "Recommended grades label is required.")
    .max(40, "Recommended grades label is too long."),
  capacity: z.coerce
    .number()
    .int("Capacity must be a whole number.")
    .min(1, "Capacity must be at least 1.")
    .max(500, "Capacity must be 500 or fewer."),
  classroom_code: optionalTrimmedText(40),
  classroom_link: optionalHttpsUrlSchema,
});

export const settingsUpdateSchema = z
  .object({
    campName: z
      .string()
      .trim()
      .min(2, "Camp name is required.")
      .max(120, "Camp name is too long."),
    campYear: z.coerce.number().int().min(2025).max(2100),
    campStartDate: z
      .string()
      .trim()
      .regex(dateOnlyRegex, "Start date must use YYYY-MM-DD format."),
    campEndDate: z
      .string()
      .trim()
      .regex(dateOnlyRegex, "End date must use YYYY-MM-DD format."),
    registrationOpensAt: z
      .string()
      .trim()
      .refine(
        (val) => !Number.isNaN(Date.parse(val)),
        "Enter a valid registration open timestamp."
      ),
    registrationClosesAt: z
      .string()
      .trim()
      .refine(
        (val) => !Number.isNaN(Date.parse(val)),
        "Enter a valid registration close timestamp."
      ),
    timezone: z.string().trim().min(3, "Timezone is required.").max(64),
    contactEmail: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid contact email.")
      .max(254),
    donateEnabled: z.boolean(),
    xpRules: z.object({
      attendance: z.coerce.number().int().min(0).max(500),
      homework_submit: z.coerce.number().int().min(0).max(500),
      quiz_correct: z.coerce.number().int().min(0).max(200),
      subject_badge: z.coerce.number().int().min(0).max(500),
    }),
    certificateMinAttendance: z.coerce
      .number()
      .int()
      .min(1, "Minimum attendance must be at least 1.")
      .max(10, "Minimum attendance cannot exceed 10."),
  })
  .refine((data) => data.campEndDate >= data.campStartDate, {
    path: ["campEndDate"],
    message: "Camp end date must be on or after start date.",
  })
  .refine(
    (data) =>
      Date.parse(data.registrationClosesAt) >
      Date.parse(data.registrationOpensAt),
    {
      path: ["registrationClosesAt"],
      message: "Registration close time must be after open time.",
    }
  );

export const removeStaffSchema = z.object({
  profileId: z.string().uuid("Invalid staff profile ID."),
});

export type UpdateRegistrationStatusInput = z.input<
  typeof updateRegistrationStatusSchema
>;
export type ResetStudentPasswordInput = z.input<
  typeof resetStudentPasswordSchema
>;
export type SubjectUpsertInput = z.input<typeof subjectUpsertSchema>;
export type DeleteSubjectInput = z.input<typeof deleteSubjectSchema>;
export type ReorderSubjectsInput = z.input<typeof reorderSubjectsSchema>;
export type SessionUpsertInput = z.input<typeof sessionUpsertSchema>;
export type TeacherUpsertInput = z.input<typeof teacherUpsertSchema>;
export type DeleteTeacherInput = z.input<typeof deleteTeacherSchema>;
export type AnnouncementUpsertInput = z.input<typeof announcementUpsertSchema>;
export type DeleteAnnouncementInput = z.input<typeof deleteAnnouncementSchema>;
export type MarkMessageReadInput = z.input<typeof markMessageReadSchema>;
export type DivisionUpdateInput = z.input<typeof divisionUpdateSchema>;
export type SettingsUpdateInput = z.input<typeof settingsUpdateSchema>;
export type RemoveStaffInput = z.input<typeof removeStaffSchema>;
