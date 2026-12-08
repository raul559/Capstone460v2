import type { AnalysisDetail } from '@/api/analyses';
import {
  DEFAULT_PREDICTION_DESCRIPTION,
  formatConfidencePercent,
  predictionDescriptions,
  predictionLabels,
  riskLabels,
} from '@/constants/prediction-labels';

/**
 * What a conversation is about. An analysis always comes from the server (by
 * id), never from route params, so the chat shows exactly the saved result.
 */
export type ChatContext =
  | { kind: 'analysis'; analysis: AnalysisDetail }
  | { kind: 'condition'; code: string };

/** The facts the chat shows about a completed analysis. */
export type AnalysisFacts = {
  finding: string;
  confidencePercent: string;
  riskLabel: string;
  description: string;
};

/** Null unless the analysis completed with a risk level: only that is a result. */
export function analysisFacts(analysis: AnalysisDetail): AnalysisFacts | null {
  const top = [...analysis.predictions].sort((a, b) => a.rank - b.rank)[0];
  if (analysis.status !== 'completed' || !analysis.risk_level || !top) return null;
  return {
    finding: predictionLabels[top.label] ?? top.label,
    confidencePercent: formatConfidencePercent(top.probability),
    riskLabel: riskLabels[analysis.risk_level] ?? analysis.risk_level,
    description: predictionDescriptions[top.label] ?? DEFAULT_PREDICTION_DESCRIPTION,
  };
}

/** A known class code, or undefined: route params are client input. */
export function knownCondition(code: string | undefined): string | undefined {
  const normalized = code?.trim().toLowerCase();
  return normalized && Object.hasOwn(predictionLabels, normalized) ? normalized : undefined;
}

/**
 * What each question is sent about. Only a loaded analysis (the user's own,
 * checked by the server) or a known condition; otherwise general questions.
 */
export function contextSubject(
  context: ChatContext | null,
): { analysisId?: string; condition?: string } {
  if (context?.kind === 'analysis') return { analysisId: context.analysis.id };
  if (context?.kind === 'condition') return { condition: context.code };
  return {};
}

/** The chat topic shown in the session card. */
export function contextTopic(context: ChatContext | null, hasImage: boolean): string {
  if (context?.kind === 'analysis') return 'Questions about your result';
  if (context?.kind === 'condition') return `About ${predictionLabels[context.code]}`;
  return hasImage ? 'Skin image questions' : 'Skin health questions';
}

/**
 * The assistant's first message for a conversation with context. Fixed,
 * reviewed wording built from the saved result, not generated text: it
 * repeats the result as saved and never re-judges it.
 */
export function contextIntro(context: ChatContext): string {
  if (context.kind === 'condition') {
    const name = predictionLabels[context.code];
    const description = predictionDescriptions[context.code] ?? DEFAULT_PREDICTION_DESCRIPTION;
    return `Let's talk about ${name.toLowerCase()}. ${description} Ask me about common signs, risk factors, or when to see a dermatologist.`;
  }

  const facts = analysisFacts(context.analysis);
  if (!facts) {
    return "This analysis didn't produce a result, so there is nothing to interpret. I can still answer general skin-health questions, or you can try again with a clearer photo.";
  }
  return `This conversation is about your analysis. The model's closest match was ${facts.finding} (${facts.confidencePercent}% confidence), and SkinAI's rule-based assessment was "${facts.riskLabel}". ${facts.description} I can explain what this means and what to watch for, but I can't confirm a diagnosis or change this result.`;
}

export type ChatContextState = {
  context: ChatContext | null;
  isLoading: boolean;
  failed: boolean;
};

/** Combines the requested analysis (if any) and condition into one context. */
export function resolveChatContext(input: {
  wantsAnalysis: boolean;
  analysis: AnalysisDetail | undefined;
  condition: string | undefined;
  isPending: boolean;
  isError: boolean;
  signedOut: boolean;
}): ChatContextState {
  if (input.analysis) {
    return { context: { kind: 'analysis', analysis: input.analysis }, isLoading: false, failed: false };
  }
  if (input.wantsAnalysis) {
    const failed = input.isError || input.signedOut;
    return { context: null, isLoading: !failed && input.isPending, failed };
  }
  return {
    context: input.condition ? { kind: 'condition', code: input.condition } : null,
    isLoading: false,
    failed: false,
  };
}

/** The pinned card's text, or null when the chat has no context. */
export function contextCardText(state: ChatContextState): { title: string; body?: string } | null {
  if (state.isLoading) return { title: 'Loading your result…' };
  if (state.failed) {
    return {
      title: "Your result couldn't be loaded",
      body: 'You can still ask general skin-health questions.',
    };
  }
  const { context } = state;
  if (!context) return null;
  if (context.kind === 'condition') return { title: `Talking about: ${predictionLabels[context.code]}` };

  const facts = analysisFacts(context.analysis);
  if (!facts) return { title: 'Talking about: an analysis with no result' };
  return {
    title: `Talking about: ${facts.finding}`,
    body: `Your result · ${facts.confidencePercent}% model confidence · ${facts.riskLabel}
Preliminary AI finding · Not a diagnosis`,
  };
}
