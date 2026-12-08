import type { ApiErrorCode } from '@/api/v2-client';
import type { AnalysisDetail, AnalysisSummary } from '@/api/analyses';
import { riskLabels } from '@/features/analysis/utils/prediction-labels';
import type { DisplayPrediction } from '@/features/analysis/types';

export type AnalysisOutcome =
  | { kind: 'result'; riskLevel: string; label: string }
  | { kind: 'failed'; label: string }
  | { kind: 'in_progress'; label: string };

/**
 * What a saved analysis may be shown as. Only a completed analysis with a risk
 * level is a result; failed or unfinished ones never carry a risk label, so
 * they can never read as low risk (CLAUDE.md, Safety-Critical Rules).
 */
export function describeOutcome(
  analysis: Pick<AnalysisSummary, 'status' | 'risk_level'>,
): AnalysisOutcome {
  if (analysis.status === 'completed' && analysis.risk_level) {
    return {
      kind: 'result',
      riskLevel: analysis.risk_level,
      label: riskLabels[analysis.risk_level] ?? analysis.risk_level,
    };
  }
  if (analysis.status === 'failed') return { kind: 'failed', label: "Couldn't be analyzed" };
  return { kind: 'in_progress', label: 'Still being analyzed' };
}

export function formatAnalysisDate(iso: string, locale?: string): string {
  return new Date(iso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
}

/** Saved predictions in the shape the existing result cards render. */
export function toDisplayPredictions(detail: AnalysisDetail): DisplayPrediction[] {
  return [...detail.predictions]
    .sort((a, b) => a.rank - b.rank)
    .map((prediction) => ({ label: prediction.label, confidence: prediction.probability }));
}

/** The versions that make a result traceable, as short readable lines. */
export function describeVersions(detail: AnalysisDetail): string[] {
  return [
    detail.model_version && `Model: ${detail.model_version}`,
    detail.rule_set_version && `Rules: ${detail.rule_set_version}`,
    detail.preprocessing_version && `Image preparation: ${detail.preprocessing_version}`,
  ].filter((line): line is string => Boolean(line));
}

const MESSAGE_BY_CODE: Partial<Record<ApiErrorCode, string>> = {
  unauthorized: 'Your session ended. Sign in again to see your history.',
  network: "You're offline or SkinAI can't be reached. Check your connection.",
  timeout: 'SkinAI took too long to respond. Please try again.',
  service_unavailable: 'SkinAI is temporarily unavailable. Please try again soon.',
};

export function historyErrorMessage(code: ApiErrorCode | undefined): string {
  return (code && MESSAGE_BY_CODE[code]) ?? 'Something went wrong loading your history.';
}
