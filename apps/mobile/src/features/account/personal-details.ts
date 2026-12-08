import { z } from 'zod';

import { ApiError, type ApiErrorCode } from '@/api/v2-client';
import { optionalNameSchema } from '@/utils/profile-name-schema';

export const personalDetailsSchema = z.object({
  firstName: optionalNameSchema,
  lastName: optionalNameSchema,
});

export type PersonalDetailsInput = z.input<typeof personalDetailsSchema>;
export type PersonalDetailsOutput = z.output<typeof personalDetailsSchema>;

export const PERSONAL_DETAILS_COPY = {
  eyebrow: 'PERSONAL DETAILS',
  title: 'Your name',
  description:
    'Optional. Shown only on your account screen, never next to your analyses.',
  emailNote: 'Your email is managed by your sign-in and cannot be changed here yet.',
  save: 'Save',
  loading: 'Loading your details…',
  signedOutTitle: 'Sign in to edit your details',
  signedOutBody: 'Personal details belong to an account.',
  loadFailedTitle: "Couldn't load your details",
  saveFailedTitle: "Couldn't save your details",
  retry: 'Try again',
} as const;

/** User-safe text for every API failure; raw server messages are never shown. */
export const PROFILE_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  unauthorized: 'Your session has ended. Sign in again, then try once more.',
  validation_error: 'Check the names and try again.',
  bad_request: 'Something went wrong. Please try again.',
  not_found: 'Your account could not be found. Sign in again.',
  service_unavailable: 'SkinAI is temporarily unavailable. Please try again soon.',
  // Photo-upload codes never come from the profile endpoints.
  image_too_large: 'Something went wrong. Please try again.',
  unsupported_image_type: 'Something went wrong. Please try again.',
  invalid_image: 'Something went wrong. Please try again.',
  model_unavailable: 'SkinAI is temporarily unavailable. Please try again soon.',
  assistant_unavailable: 'SkinAI is temporarily unavailable. Please try again soon.',
  timeout: 'That took too long. Check your connection and try again.',
  network: "Couldn't reach SkinAI. Check your connection and try again.",
  invalid_response: 'Something went wrong. Please try again.',
  unknown: 'Something went wrong. Please try again.',
};

export function profileErrorMessage(error: unknown): string {
  return PROFILE_ERROR_MESSAGES[error instanceof ApiError ? error.code : 'unknown'];
}
