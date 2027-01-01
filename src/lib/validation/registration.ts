import { z } from "zod";
import { studentUsernameSchema } from "./auth";

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number.")
  .max(25, "Phone number is too long.")
  .refine((val) => {
    const digits = val.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Please enter a valid phone number (at least 7 digits).");

const strongParentPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be 128 characters or fewer.")
  .refine(
    (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
    "Please include at least one letter and one number."
  );

function isValidPastBirthDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const minYear = 2005;
  return year >= minYear && parsed.getTime() < now.getTime();
}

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
 * Step 1: Parent account & contact info (PLAN.md §2 #3).
 */
export const registrationParentSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(100, "Name must be 100 characters or fewer."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(254, "Email address is too long."),
    phone: phoneSchema,
    isExistingParent: z.boolean().optional().default(false),
    password: z.string().max(128).optional().default(""),
    confirmPassword: z.string().max(128).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.isExistingParent) return;

    const passCheck = strongParentPasswordSchema.safeParse(data.password);
    if (!passCheck.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message:
          passCheck.error.issues[0]?.message ??
          "Please choose a strong password.",
      });
    }

    if (!data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Please confirm your password.",
      });
    } else if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Those passwords don't match. Please double-check them.",
      });
    }
  });

const registrationChildBaseObject = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "Please enter your child's first name.")
    .max(60, "First name must be 60 characters or fewer."),
  lastName: z
    .string()
    .trim()
    .min(1, "Please enter your child's last name.")
    .max(60, "Last name must be 60 characters or fewer."),
  grade: z.coerce
    .number({ error: "Please select a grade (K–8)." })
    .int("Grade must be a whole number.")
    .min(0, "Grade must be Kindergarten (0) through 8th grade.")
    .max(8, "Grade must be Kindergarten (0) through 8th grade."),
  birthDate: z
    .string()
    .trim()
    .refine(
      isValidPastBirthDate,
      "Please enter a valid birth date (YYYY-MM-DD)."
    ),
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
  username: studentUsernameSchema,
  password: z
    .string()
    .min(6, "Child's password must be at least 6 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  confirmPassword: z.string().min(1, "Please confirm your child's password."),
});

/**
 * Step 2: Child details + login credentials (before division selection in Step 3).
 * Google email is strictly optional (agents.md §4).
 */
export const registrationChildStepSchema = registrationChildBaseObject.refine(
  (child) => child.password === child.confirmPassword,
  {
    path: ["confirmPassword"],
    message: "Those passwords don't match. Please double-check them.",
  }
);

/**
 * Complete child record including division choice (Steps 2 + 3).
 */
export const registrationChildSchema = registrationChildBaseObject
  .extend({
    divisionId: z.coerce
      .number({ error: "Please choose a division for your child." })
      .int("Invalid division selection.")
      .positive("Please choose a division for your child."),
  })
  .refine((child) => child.password === child.confirmPassword, {
    path: ["confirmPassword"],
    message: "Those passwords don't match. Please double-check them.",
  });

/**
 * Step 4: Emergency contact (PLAN.md §2 #3).
 */
export const registrationEmergencyContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter an emergency contact name.")
    .max(100, "Contact name must be 100 characters or fewer."),
  phone: phoneSchema,
});

/**
 * Step 5: Required parental & Code of Conduct consents + optional photo/recording consent.
 */
export const registrationConsentsSchema = z.object({
  parentalRegistration: z.literal(true, {
    error: "Parental consent is required before registering a student.",
  }),
  photoRecording: z.boolean(),
  codeOfConduct: z.literal(true, {
    error: "Please review and accept the Camp Code of Conduct to continue.",
  }),
});

/**
 * Full 6-step registration payload validated on client and server.
 */
export const registrationSubmitSchema = z
  .object({
    parent: registrationParentSchema,
    children: z
      .array(registrationChildSchema)
      .min(1, "Please add at least one child to register.")
      .max(6, "You can register up to 6 children in one submission."),
    emergencyContact: registrationEmergencyContactSchema,
    consents: registrationConsentsSchema,
  })
  .superRefine((data, ctx) => {
    const seen = new Map<string, number>();
    data.children.forEach((child, index) => {
      const normalized = child.username.trim().toLowerCase();
      if (seen.has(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["children", index, "username"],
          message:
            "Each child needs their own unique username. Please pick a different one.",
        });
      } else {
        seen.set(normalized, index);
      }
    });
  });

export type RegistrationParentInput = z.input<typeof registrationParentSchema>;
export type RegistrationParentValues = z.output<
  typeof registrationParentSchema
>;

export type RegistrationChildStepInput = z.input<
  typeof registrationChildStepSchema
>;
export type RegistrationChildInput = z.input<typeof registrationChildSchema>;
export type RegistrationChildValues = z.output<typeof registrationChildSchema>;

export type RegistrationEmergencyContactInput = z.input<
  typeof registrationEmergencyContactSchema
>;
export type RegistrationEmergencyContactValues = z.output<
  typeof registrationEmergencyContactSchema
>;

export type RegistrationConsentsInput = z.input<
  typeof registrationConsentsSchema
>;
export type RegistrationConsentsValues = z.output<
  typeof registrationConsentsSchema
>;

export type RegistrationSubmitInput = z.input<typeof registrationSubmitSchema>;
export type RegistrationSubmitValues = z.output<
  typeof registrationSubmitSchema
>;
