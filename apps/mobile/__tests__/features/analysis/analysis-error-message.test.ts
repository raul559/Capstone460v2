import { ApiError, type ApiErrorCode } from '@/api/v2-client';
import {
  ANALYSIS_ERROR_MESSAGES,
  analysisErrorMessage,
} from '@/features/analysis/utils/analysis-error-message';

it.each(Object.keys(ANALYSIS_ERROR_MESSAGES) as ApiErrorCode[])(
  'has user-safe text for %s',
  (code) => {
    expect(analysisErrorMessage(new ApiError(code))).toBe(ANALYSIS_ERROR_MESSAGES[code]);
  },
);

it('says plainly that the photo was not analyzed when the model is unavailable', () => {
  expect(analysisErrorMessage(new ApiError('model_unavailable'))).toMatch(/not analyzed/);
});

it('falls back to generic text for errors that are not ApiErrors', () => {
  expect(analysisErrorMessage(new Error('raw server text'))).toBe(ANALYSIS_ERROR_MESSAGES.unknown);
});
