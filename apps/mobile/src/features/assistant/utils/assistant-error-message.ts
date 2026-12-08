import { ApiError, type ApiErrorCode } from '@/api/v2-client';

const UNAVAILABLE =
  "The assistant can't answer right now. Your result is unchanged. Please try again soon.";
const GENERIC = "Something went wrong, so I couldn't answer. Please try again.";

/** User-safe text for a failed assistant reply; server text is never shown. */
export const ASSISTANT_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  unauthorized: 'Sign in to chat with the SkinAI assistant.',
  not_found: 'That result is no longer available, so I can only answer general questions.',
  assistant_unavailable: UNAVAILABLE,
  service_unavailable: UNAVAILABLE,
  model_unavailable: UNAVAILABLE,
  timeout: 'That took too long. Check your connection and try again.',
  network: "Couldn't reach SkinAI. Check your connection and try again.",
  validation_error: 'That message could not be sent. Try a shorter question.',
  bad_request: GENERIC,
  image_too_large: GENERIC,
  unsupported_image_type: GENERIC,
  invalid_image: GENERIC,
  invalid_response: GENERIC,
  unknown: GENERIC,
};

export function assistantErrorMessage(error: unknown): string {
  return ASSISTANT_ERROR_MESSAGES[error instanceof ApiError ? error.code : 'unknown'];
}
