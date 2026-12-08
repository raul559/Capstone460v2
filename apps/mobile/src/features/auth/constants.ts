import type { AuthErrorCode } from '@/features/auth/types';

/** Client-side minimum; the identity provider enforces its own policy server-side. */
export const PASSWORD_MIN_LENGTH = 8;

/** Matches the database limit on app.user_profiles names (DATA_MODEL.md). */
export const NAME_MAX_LENGTH = 100;

export const AUTH_VALIDATION = {
  invalidEmail: 'Enter a valid email address.',
  passwordRequired: 'Enter your password.',
  passwordTooShort: `Use at least ${PASSWORD_MIN_LENGTH} characters.`,
  passwordsDiffer: 'Passwords do not match.',
  nameTooLong: `Use at most ${NAME_MAX_LENGTH} characters.`,
} as const;

/** User-safe messages for every auth failure. Never shows raw provider errors. */
export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  auth_unavailable:
    "Accounts aren't available yet. You can keep using SkinAI without signing in.",
  invalid_credentials: "That email and password don't match an account.",
  email_in_use: 'An account with this email already exists. Try signing in instead.',
  weak_password: 'Choose a stronger password: longer, and harder to guess.',
  email_confirmation_required: 'Check your email to confirm your account, then sign in.',
  network: "Couldn't reach SkinAI. Check your connection and try again.",
  unknown: 'Something went wrong. Please try again.',
};

export const SIGN_IN_COPY = {
  eyebrow: 'SIGN IN',
  title: 'Welcome back',
  description: 'Sign in to keep your analyses and chats with your account.',
  submit: 'Sign in',
  switchPrompt: 'Create an account',
} as const;

export const REGISTER_COPY = {
  eyebrow: 'CREATE ACCOUNT',
  title: 'Create your account',
  description: 'Names are optional. SkinAI never shows your name next to your analyses.',
  submit: 'Create account',
  switchPrompt: 'I already have an account',
} as const;

export const AUTH_NOTICE_TITLE = "Couldn't complete that";
