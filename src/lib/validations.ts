import { z } from "zod";

export const JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Enter your name.")
  .max(80, "Name must be 80 characters or fewer.");

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

export const signUpSchema = z.object({
  displayName: displayNameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

export const circleNameSchema = z
  .string()
  .trim()
  .min(1, "Enter a circle name.")
  .max(80, "Circle name must be 80 characters or fewer.");

export const joinCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .refine((value) => value.length === 6, "Enter the 6-character join code.")
  .refine(
    (value) =>
      [...value].every((character) => JOIN_CODE_ALPHABET.includes(character)),
    "That code does not look right. Check it and try again.",
  );

export const taskInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter a task title.")
    .max(120, "Title must be 120 characters or fewer."),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer.")
    .optional()
    .transform((value) => (value ? value : undefined)),
  assigneeId: z
    .string()
    .uuid()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid due date.")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const contactInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a contact name.")
    .max(80, "Name must be 80 characters or fewer."),
  role: z
    .string()
    .trim()
    .min(1, "Enter a role, such as Doctor.")
    .max(80, "Role must be 80 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(40, "Phone must be 40 characters or fewer.")
    .optional()
    .transform((value) => (value ? value : undefined)),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer.")
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export const uuidSchema = z.string().uuid();

export const taskUpdateSchema = taskInputSchema.extend({
  taskId: uuidSchema,
});

export const contactUpdateSchema = contactInputSchema.extend({
  contactId: uuidSchema,
});
