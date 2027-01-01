import { z } from "zod";

const strongAdultPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be 128 characters or fewer.")
  .refine(
    (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
    "Please include at least one letter and one number."
  );

export const studentUsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters.")
  .max(30, "Username must be 30 characters or fewer.")
  .regex(
    /^[a-z0-9._-]+$/,
    "Username can only use letters, numbers, dots, dashes, or underscores."
  );

export const studentLoginSchema = z.object({
  username: studentUsernameSchema,
  password: z
    .string()
    .min(6, "Please enter your password (at least 6 characters).")
    .max(128, "Password is too long."),
});

export const parentSignInSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long."),
  password: z
    .string()
    .min(8, "Please enter your password (at least 8 characters).")
    .max(128, "Password is too long."),
  next: z.string().max(300).optional(),
});

export const parentSignUpSchema = z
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
    password: strongAdultPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Those passwords don't match. Please double-check them.",
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter the email address on your account.")
    .max(254, "Email address is too long."),
});

export const resetPasswordSchema = z
  .object({
    password: strongAdultPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Those passwords don't match. Please try again.",
  });

export const staffInviteAcceptSchema = z
  .object({
    token: z
      .string()
      .trim()
      .min(16, "This invite link looks incomplete or invalid.")
      .max(256, "This invite link is invalid."),
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(100, "Name must be 100 characters or fewer."),
    password: strongAdultPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Those passwords don't match. Please double-check them.",
  });

export const staffCreateInviteSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address to invite.")
    .max(254, "Email address is too long."),
});

export type StudentLoginInput = z.input<typeof studentLoginSchema>;
export type StudentLoginValues = z.output<typeof studentLoginSchema>;

export type ParentSignInInput = z.input<typeof parentSignInSchema>;
export type ParentSignInValues = z.output<typeof parentSignInSchema>;

export type ParentSignUpInput = z.input<typeof parentSignUpSchema>;
export type ParentSignUpValues = z.output<typeof parentSignUpSchema>;

export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;
export type ForgotPasswordValues = z.output<typeof forgotPasswordSchema>;

export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
export type ResetPasswordValues = z.output<typeof resetPasswordSchema>;

export type StaffInviteAcceptInput = z.input<typeof staffInviteAcceptSchema>;
export type StaffInviteAcceptValues = z.output<typeof staffInviteAcceptSchema>;

export type StaffCreateInviteInput = z.input<typeof staffCreateInviteSchema>;
export type StaffCreateInviteValues = z.output<typeof staffCreateInviteSchema>;
