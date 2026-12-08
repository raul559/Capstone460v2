import { ApiError, type ApiErrorCode } from '@/api/v2-client';

const GENERIC = 'Something went wrong. Please try again.';

/** User-safe text for every way submitting an analysis can fail; server text is never shown. */
export const ANALYSIS_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  unauthorized: 'Your session has ended. Sign in again, then try once more.',
  image_too_large: 'This photo is too large. Choose a photo under 10 MB.',
  unsupported_image_type: 'This photo type is not supported. Use a JPG or PNG photo.',
  invalid_image:
    "This photo couldn't be read, or it is too small. Choose a clear JPG or PNG photo.",
  // The app checks every answer before sending, so a rejected request is not
  // something the user can fix by changing answers; say so neutrally.
  validation_error: GENERIC,
  model_unavailable:
    'Photo analysis is temporarily unavailable. Your photo was not analyzed; please try again later.',
  service_unavailable: 'SkinAI is temporarily unavailable. Please try again soon.',
  // Never returned by uploads; listed so every code has text.
  assistant_unavailable: 'SkinAI is temporarily unavailable. Please try again soon.',
  timeout: 'The analysis took too long. Check your connection and try again.',
  network: "Couldn't reach SkinAI. Check your connection and try again.",
  bad_request: GENERIC,
  not_found: GENERIC,
  invalid_response: GENERIC,
  unknown: GENERIC,
};

export function analysisErrorMessage(error: unknown): string {
  return ANALYSIS_ERROR_MESSAGES[error instanceof ApiError ? error.code : 'unknown'];
}
