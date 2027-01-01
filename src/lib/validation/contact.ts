import { z } from "zod";

/**
 * Shared client + server Zod validation schema for the public Contact form
 * (agents.md §3, TASKS.md J6). Includes optional `website` honeypot field.
 */
export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address so we can reply.")
    .max(254, "Email address is too long."),
  subject: z
    .string()
    .trim()
    .min(3, "Please add a short subject (at least 3 characters).")
    .max(150, "Subject must be 150 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(10, "Please share a bit more detail (at least 10 characters).")
    .max(2000, "Message must be 2,000 characters or fewer."),
  website: z.string().max(200).optional().default(""),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;
