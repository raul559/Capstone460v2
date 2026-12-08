import type { QuestionnaireAnswers } from '@/features/questionnaire/types';

export type QuestionnaireState = {
  stepIndex: number;
  answers: QuestionnaireAnswers;
};

export type QuestionnaireAction =
  | { type: 'toggleAnswer'; questionId: string; value: string }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'reset' };

/** Starts on the first step with every question unanswered. */
export function createInitialQuestionnaireState(): QuestionnaireState {
  return { stepIndex: 0, answers: {} };
}

/**
 * Pure state transitions for the questionnaire. Selecting the current answer
 * again removes it, so a question can always return to unanswered.
 */
export function questionnaireReducer(
  state: QuestionnaireState,
  action: QuestionnaireAction,
  stepCount: number,
): QuestionnaireState {
  switch (action.type) {
    case 'toggleAnswer':
      return { ...state, answers: toggleAnswer(state.answers, action.questionId, action.value) };
    case 'next':
      return { ...state, stepIndex: Math.min(state.stepIndex + 1, stepCount - 1) };
    case 'back':
      return { ...state, stepIndex: Math.max(state.stepIndex - 1, 0) };
    case 'reset':
      return createInitialQuestionnaireState();
  }
}

function toggleAnswer(
  answers: QuestionnaireAnswers,
  questionId: string,
  value: string,
): QuestionnaireAnswers {
  if (answers[questionId] !== value) {
    return { ...answers, [questionId]: value };
  }

  const { [questionId]: _cleared, ...remaining } = answers;
  return remaining;
}

export function countAnswered(answers: QuestionnaireAnswers, questionIds: readonly string[]) {
  return questionIds.filter((id) => id in answers).length;
}
