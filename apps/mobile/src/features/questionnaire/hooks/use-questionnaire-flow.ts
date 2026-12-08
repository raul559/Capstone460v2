import { useCallback, useReducer } from 'react';

import { QUESTIONNAIRE_STEPS } from '@/features/questionnaire/constants';
import {
  createInitialQuestionnaireState,
  questionnaireReducer,
  type QuestionnaireAction,
  type QuestionnaireState,
} from '@/features/questionnaire/utils/questionnaire-reducer';

const STEP_COUNT = QUESTIONNAIRE_STEPS.length;

function reduceSteps(state: QuestionnaireState, action: QuestionnaireAction) {
  return questionnaireReducer(state, action, STEP_COUNT);
}

/**
 * Step navigation and answers for the guided questionnaire. Answers live only
 * in component memory: they are never persisted, sent, or scored.
 */
export function useQuestionnaireFlow() {
  const [state, dispatch] = useReducer(reduceSteps, undefined, createInitialQuestionnaireState);

  const toggleAnswer = useCallback(
    (questionId: string, value: string) => dispatch({ type: 'toggleAnswer', questionId, value }),
    [],
  );
  const goNext = useCallback(() => dispatch({ type: 'next' }), []);
  const goBack = useCallback(() => dispatch({ type: 'back' }), []);
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);

  return {
    step: QUESTIONNAIRE_STEPS[state.stepIndex],
    stepIndex: state.stepIndex,
    stepCount: STEP_COUNT,
    isFirstStep: state.stepIndex === 0,
    isLastStep: state.stepIndex === STEP_COUNT - 1,
    answers: state.answers,
    toggleAnswer,
    goNext,
    goBack,
    reset,
  };
}
