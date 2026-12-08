import { resultQuestions } from '@/features/analysis/utils/result-questions';

it('asks about the top finding by its readable name, then general next steps', () => {
  expect(resultQuestions('mel')).toEqual([
    'What is melanoma?',
    'What changes should I watch for?',
    'When should I see a dermatologist?',
  ]);
});

it('skips the finding question when there is no known top finding', () => {
  expect(resultQuestions(undefined)).toHaveLength(2);
  expect(resultQuestions('unknown_label')).toHaveLength(2);
});

it('never suggests asking the assistant to judge the risk', () => {
  for (const question of resultQuestions('mel')) {
    expect(question).not.toMatch(/risk|cancer\?|diagnos/i);
  }
});
