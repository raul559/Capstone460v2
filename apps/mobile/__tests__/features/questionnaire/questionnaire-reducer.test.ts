import { QUESTIONNAIRE_STEPS } from '@/features/questionnaire/constants';
import {
  countAnswered,
  createInitialQuestionnaireState,
  questionnaireReducer,
  type QuestionnaireAction,
  type QuestionnaireState,
} from '@/features/questionnaire/utils/questionnaire-reducer';

const STEP_COUNT = 3;

function reduce(state: QuestionnaireState, ...actions: QuestionnaireAction[]) {
  return actions.reduce((current, action) => questionnaireReducer(current, action, STEP_COUNT), state);
}

describe('questionnaireReducer', () => {
  it('starts on the first step with nothing answered', () => {
    expect(createInitialQuestionnaireState()).toEqual({ stepIndex: 0, answers: {} });
  });

  it('records an answer and replaces it with a different choice', () => {
    const state = reduce(
      createInitialQuestionnaireState(),
      { type: 'toggleAnswer', questionId: 'sex', value: 'female' },
      { type: 'toggleAnswer', questionId: 'sex', value: 'male' },
    );

    expect(state.answers).toEqual({ sex: 'male' });
  });

  it('returns a question to unanswered when the same choice is pressed again', () => {
    const state = reduce(
      createInitialQuestionnaireState(),
      { type: 'toggleAnswer', questionId: 'bleeding', value: 'no' },
      { type: 'toggleAnswer', questionId: 'bleeding', value: 'no' },
    );

    expect('bleeding' in state.answers).toBe(false);
  });

  it('keeps the step index within the first and last step', () => {
    const start = createInitialQuestionnaireState();

    expect(reduce(start, { type: 'back' }).stepIndex).toBe(0);
    expect(reduce(start, { type: 'next' }, { type: 'next' }, { type: 'next' }).stepIndex).toBe(2);
  });

  it('keeps answers when moving between steps and clears them on reset', () => {
    const answered = reduce(
      createInitialQuestionnaireState(),
      { type: 'toggleAnswer', questionId: 'age_range', value: '30_49' },
      { type: 'next' },
      { type: 'back' },
    );

    expect(answered.answers).toEqual({ age_range: '30_49' });
    expect(reduce(answered, { type: 'reset' })).toEqual(createInitialQuestionnaireState());
  });
});

describe('countAnswered', () => {
  it('counts only the listed questions that have an answer', () => {
    expect(countAnswered({ sex: 'male', pain: 'no' }, ['age_range', 'sex'])).toBe(1);
  });
});

describe('QUESTIONNAIRE_STEPS', () => {
  it('has three steps with unique question ids and option values', () => {
    const questions = QUESTIONNAIRE_STEPS.flatMap((step) => step.questions);
    const ids = questions.map((question) => question.id);

    expect(QUESTIONNAIRE_STEPS).toHaveLength(STEP_COUNT);
    expect(new Set(ids).size).toBe(ids.length);
    questions.forEach((question) => {
      const values = question.options.map((option) => option.value);
      expect(new Set(values).size).toBe(values.length);
    });
  });
});
