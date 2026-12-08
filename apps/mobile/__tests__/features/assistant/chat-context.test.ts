import type { AnalysisDetail } from '@/api/analyses';
import {
  contextCardText,
  contextIntro,
  contextTopic,
  knownCondition,
  resolveChatContext,
} from '@/features/assistant/utils/chat-context';

const COMPLETED: AnalysisDetail = {
  id: '3f1c2a4e-8b7d-4e6f-9a1b-2c3d4e5f6a7b',
  status: 'completed',
  created_at: '2026-12-08T10:00:00Z',
  completed_at: '2026-12-08T10:00:05Z',
  risk_level: 'high_risk',
  failure_code: null,
  model_version: 'resnet50-v4',
  rule_set_version: 'cf-rules-v1',
  preprocessing_version: 'preproc-v1',
  predictions: [
    { label: 'nv', rank: 2, probability: 0.1 },
    { label: 'mel', rank: 1, probability: 0.82 },
  ],
};
const FAILED: AnalysisDetail = { ...COMPLETED, status: 'failed', risk_level: null, predictions: [] };

const BASE = { wantsAnalysis: false, analysis: undefined, condition: undefined, isPending: false, isError: false, signedOut: false };

describe('contextIntro', () => {
  it('repeats the saved result exactly: top finding, confidence, and risk', () => {
    const intro = contextIntro({ kind: 'analysis', analysis: COMPLETED });

    expect(intro).toContain('Melanoma (82.0% confidence)');
    expect(intro).toContain('"High Risk"');
    expect(intro).toMatch(/can't confirm a diagnosis or change this result/);
  });

  it('never describes a failed analysis as a result or a risk level', () => {
    const intro = contextIntro({ kind: 'analysis', analysis: FAILED });

    expect(intro).toMatch(/didn't produce a result/);
    expect(intro).not.toMatch(/risk/i);
  });

  it('introduces a condition by its readable name', () => {
    expect(contextIntro({ kind: 'condition', code: 'bcc' })).toMatch(/^Let's talk about basal cell carcinoma\./);
  });
});

describe('resolveChatContext', () => {
  it('prefers the loaded analysis', () => {
    expect(resolveChatContext({ ...BASE, wantsAnalysis: true, analysis: COMPLETED }).context).toEqual({
      kind: 'analysis',
      analysis: COMPLETED,
    });
  });

  it('is loading, then failed, while an analysis is wanted but missing', () => {
    expect(resolveChatContext({ ...BASE, wantsAnalysis: true, isPending: true })).toMatchObject({ isLoading: true, failed: false });
    expect(resolveChatContext({ ...BASE, wantsAnalysis: true, isError: true })).toMatchObject({ isLoading: false, failed: true });
    expect(resolveChatContext({ ...BASE, wantsAnalysis: true, isPending: true, signedOut: true })).toMatchObject({ failed: true });
  });

  it('uses the condition when no analysis was asked for', () => {
    expect(resolveChatContext({ ...BASE, condition: 'mel' }).context).toEqual({ kind: 'condition', code: 'mel' });
    expect(resolveChatContext(BASE).context).toBeNull();
  });
});

describe('route input', () => {
  it('accepts only known condition codes', () => {
    expect(knownCondition(' MEL ')).toBe('mel');
    expect(knownCondition('constructor')).toBeUndefined();
    expect(knownCondition('made-up')).toBeUndefined();
  });
});

describe('labels', () => {
  it('names the topic and pins the result with its not-a-diagnosis note', () => {
    const state = { context: { kind: 'analysis', analysis: COMPLETED } as const, isLoading: false, failed: false };

    expect(contextTopic(state.context, false)).toBe('Questions about your result');
    expect(contextCardText(state)).toEqual({
      title: 'Talking about: Melanoma',
      body: 'Your result · 82.0% model confidence · High Risk\nPreliminary AI finding · Not a diagnosis',
    });
    expect(contextTopic({ kind: 'condition', code: 'mel' }, false)).toBe('About Melanoma');
  });
});
