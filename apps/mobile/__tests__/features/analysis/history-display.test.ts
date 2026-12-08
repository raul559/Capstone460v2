import type { AnalysisDetail } from '@/api/analyses';
import {
  describeOutcome,
  describeVersions,
  historyErrorMessage,
  toDisplayPredictions,
} from '@/features/analysis/utils/history-display';

const DETAIL: AnalysisDetail = {
  id: '3f1c2a4e-8b7d-4e6f-9a1b-2c3d4e5f6a7b',
  status: 'completed',
  created_at: '2026-12-03T18:00:00Z',
  completed_at: '2026-12-03T18:00:05Z',
  risk_level: 'clinician_review',
  failure_code: null,
  model_version: 'resnet50-v1',
  rule_set_version: 'cf-rules-v1',
  preprocessing_version: 'pre-v1',
  predictions: [
    { label: 'nv', rank: 2, probability: 0.3 },
    { label: 'mel', rank: 1, probability: 0.61 },
  ],
};

describe('describeOutcome', () => {
  it('shows a risk label only for a completed analysis', () => {
    expect(describeOutcome({ status: 'completed', risk_level: 'low_risk' })).toEqual({
      kind: 'result',
      riskLevel: 'low_risk',
      label: 'Low Risk',
    });
  });

  it('never presents a failed analysis as a result, even if a risk level slipped in', () => {
    const outcome = describeOutcome({ status: 'failed', risk_level: 'low_risk' });

    expect(outcome.kind).toBe('failed');
    expect(outcome.label).not.toMatch(/risk/i);
  });

  it.each(['pending', 'processing'] as const)('treats %s as still in progress', (status) => {
    expect(describeOutcome({ status, risk_level: null }).kind).toBe('in_progress');
  });

  it('treats a completed analysis without a risk level as unfinished, not low risk', () => {
    expect(describeOutcome({ status: 'completed', risk_level: null }).kind).toBe('in_progress');
  });
});

describe('saved result display', () => {
  it('orders predictions by rank and maps probability to confidence', () => {
    expect(toDisplayPredictions(DETAIL)).toEqual([
      { label: 'mel', confidence: 0.61 },
      { label: 'nv', confidence: 0.3 },
    ]);
  });

  it('lists the versions that make the result traceable', () => {
    expect(describeVersions(DETAIL)).toEqual([
      'Model: resnet50-v1',
      'Rules: cf-rules-v1',
      'Image preparation: pre-v1',
    ]);
  });

  it('maps error codes to safe text and falls back for unknown ones', () => {
    expect(historyErrorMessage('network')).toMatch(/offline/);
    expect(historyErrorMessage(undefined)).toBe('Something went wrong loading your history.');
  });
});
