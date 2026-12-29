import { z } from "zod";

export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "A lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "A capital letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "A number", test: (value: string) => /[0-9]/.test(value) },
  { label: "A special character", test: (value: string) => /[^A-Za-z0-9\s]/.test(value) },
];

const newPassword = z
  .string()
  .refine(
    (value) => PASSWORD_RULES.every((rule) => rule.test(value)),
    "Password doesn't meet all the requirements",
  )
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Password is too long");

const optionalPassword = z.string().superRefine((value, context) => {
  if (value === "") return;
  const result = newPassword.safeParse(value);
  if (!result.success) {
    context.addIssue({ code: "custom", message: result.error.issues[0].message });
  }
});

const details = {
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter an email")
    .pipe(z.email("Enter a valid email address")),
  role: z.enum(["ADMIN", "USER"], "Choose a role"),
};

export const createUserSchema = z.object({ ...details, password: newPassword });

export const updateUserSchema = z.object({ ...details, password: optionalPassword });

export const userIdSchema = z.uuid();

export type UserInput = z.output<typeof createUserSchema>;
