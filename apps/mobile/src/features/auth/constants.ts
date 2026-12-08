import type { AuthErrorCode } from '@/features/auth/types';

/** Client-side minimum; the identity provider enforces its own policy server-side. */
export const PASSWORD_MIN_LENGTH = 8;

export const AUTH_VALIDATION = {
  invalidEmail: 'Enter a valid email address.',
  passwordRequired: 'Enter your password.',
  passwordTooShort: `Use at least ${PASSWORD_MIN_LENGTH} characters.`,
  passwordsDiffer: 'Passwords do not match.',
  passwordUnchanged: 'Choose a new password that is different from your current one.',
} as const;

export const PASSWORD_SECURITY_COPY = {
  eyebrow: 'PASSWORD & SECURITY',
  title: 'Password & security',
  description: 'Change your password or sign out of other devices.',
  changeHeading: 'Change password',
  changeSubmit: 'Change password',
  changed: 'Your password was changed.',
  devicesHeading: 'Other devices',
  devicesDescription:
    'Signs out every other phone or browser using your account. This device stays signed in.',
  devicesSubmit: 'Sign out other devices',
  devicesDone: 'Other devices are signed out.',
  signedOutTitle: 'Sign in to manage your password',
  signedOutBody: 'Password and security settings belong to an account.',
  successTitle: 'Done',
} as const;

/** User-safe messages for every auth failure. Never shows raw provider errors. */
export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  auth_unavailable:
    "Accounts aren't available yet. You can keep using SkinAI without signing in.",
  invalid_credentials: "That email and password don't match an account.",
  email_in_use: 'An account with this email already exists. Try signing in instead.',
  weak_password: 'Choose a stronger password: longer, and harder to guess.',
  email_confirmation_required: 'Check your email to confirm your account, then sign in.',
  wrong_current_password: 'Your current password is incorrect.',
  same_password: 'Choose a new password that is different from your current one.',
  reauthentication_needed:
    'This account needs an extra verification step to change its password, which the app does not support yet.',
  not_signed_in: 'Your session has ended. Sign in again, then try once more.',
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
