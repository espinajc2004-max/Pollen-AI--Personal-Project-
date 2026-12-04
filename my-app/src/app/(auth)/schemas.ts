import { z } from "zod";
import { MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/constants";

const tooLong = (max: number) => `Use ${max} characters or fewer.`;

const email = z
  .email("Enter a valid email address, like name@example.com.")
  .max(MAX_LENGTH.email, tooLong(MAX_LENGTH.email));

const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(MAX_LENGTH.password, tooLong(MAX_LENGTH.password))
  .regex(/[A-Z]/, "Add at least 1 capital letter (A–Z).")
  .regex(/[0-9]/, "Add at least 1 number (0–9).")
  .regex(/[^A-Za-z0-9]/, "Add at least 1 symbol, like ! @ # or ?.");

const name = (label: string) =>
  z.string().trim().min(1, `Enter your ${label}.`).max(MAX_LENGTH.name, tooLong(MAX_LENGTH.name));

export const PASSWORD_HINT = `${PASSWORD_MIN_LENGTH}–${MAX_LENGTH.password} characters, with 1 capital letter, 1 number and 1 symbol.`;

export const loginSchema = z.object({
  email,
  password,
  remember: z.boolean(),
});

const signupFields = z.object({
  firstName: name("first name"),
  lastName: name("last name"),
  email,
  password,
  confirmPassword: z.string().min(1, "Type your password again."),
  privacy: z.boolean().refine((agreed) => agreed, "Agree to the Terms of Service and Privacy Policy to sign up."),
});

export const signupSchema = signupFields.refine((data) => data.password === data.confirmPassword, {
  error: "Passwords don't match.",
  path: ["confirmPassword"],
  when: (payload) => signupFields.pick({ password: true, confirmPassword: true }).safeParse(payload.value).success,
});

export const profileSchema = signupFields.pick({
  firstName: true,
  lastName: true,
});

const passwordFields = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  password,
  confirmPassword: z.string().min(1, "Type your password again."),
});

export const changePasswordSchema = passwordFields
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords don't match.",
    path: ["confirmPassword"],
    when: (payload) => passwordFields.pick({ password: true, confirmPassword: true }).safeParse(payload.value).success,
  })
  .refine((data) => data.password !== data.currentPassword, {
    error: "Choose a password different from your current one.",
    path: ["password"],
    when: (payload) => passwordFields.pick({ currentPassword: true, password: true }).safeParse(payload.value).success,
  });

export const forgotPasswordSchema = z.object({ email });

const resetFields = z.object({
  password,
  confirmPassword: z.string().min(1, "Type your password again."),
});

export const resetPasswordSchema = resetFields.refine((data) => data.password === data.confirmPassword, {
  error: "Passwords don't match.",
  path: ["confirmPassword"],
});

export type ForgotPasswordValues = z.input<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.input<typeof resetPasswordSchema>;
export type LoginValues = z.input<typeof loginSchema>;
export type SignupValues = z.input<typeof signupSchema>;
export type ProfileValues = z.input<typeof profileSchema>;
export type ChangePasswordValues = z.input<typeof changePasswordSchema>;
