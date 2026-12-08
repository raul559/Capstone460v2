import { z } from 'zod';

import { AUTH_VALIDATION, PASSWORD_MIN_LENGTH } from '@/features/auth/constants';
import { optionalNameSchema } from '@/utils/profile-name-schema';

// Trim and lower-case before validating, so a trailing space from the keyboard
// never makes a valid address fail.
const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: AUTH_VALIDATION.invalidEmail }));

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: AUTH_VALIDATION.passwordRequired }),
});

export const registerSchema = z
  .object({
    firstName: optionalNameSchema,
    lastName: optionalNameSchema,
    email: emailSchema,
    password: z.string().min(PASSWORD_MIN_LENGTH, { error: AUTH_VALIDATION.passwordTooShort }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    error: AUTH_VALIDATION.passwordsDiffer,
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: AUTH_VALIDATION.passwordRequired }),
    newPassword: z.string().min(PASSWORD_MIN_LENGTH, { error: AUTH_VALIDATION.passwordTooShort }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    error: AUTH_VALIDATION.passwordsDiffer,
    path: ['confirmPassword'],
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    error: AUTH_VALIDATION.passwordUnchanged,
    path: ['newPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export type SignInFormInput = z.input<typeof signInSchema>;
export type SignInFormOutput = z.output<typeof signInSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterFormOutput = z.output<typeof registerSchema>;
