import type { AnswerOption, QuestionnaireStep } from '@/features/questionnaire/types';

/**
 * Every question and option shown by the guided questionnaire. The fields
 * follow the V1 intake form (age, sex, location, duration, symptom flags,
 * family history) so they can be mapped to expert-system evidence later.
 * Nothing here is scored: the questionnaire only collects answers in memory.
 */

const YES_NO_UNSURE: readonly AnswerOption[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'not_sure', label: 'Not sure' },
];

export const QUESTIONNAIRE_STEPS: readonly QuestionnaireStep[] = [
  {
    title: 'Begin your questionnaire',
    description:
      'Answer the questions to the best of your ability. A future version of our expert system will use them to assess your risk factors and lesion characteristics.',
    questions: [
      {
        id: 'age_range',
        prompt: 'What is your age range?',
        options: [
          { value: 'under_30', label: 'Under 30' },
          { value: '30_49', label: '30 to 49' },
          { value: '50_69', label: '50 to 69' },
          { value: '70_plus', label: '70 or older' },
          { value: 'prefer_not_to_say', label: 'Prefer not to say' },
        ],
      },
      {
        id: 'sex',
        prompt: 'What sex were you assigned at birth?',
        options: [
          { value: 'female', label: 'Female' },
          { value: 'male', label: 'Male' },
          { value: 'prefer_not_to_say', label: 'Prefer not to say' },
        ],
      },
    ],
  },
  {
    title: 'About the spot',
    description: 'Tell us where the spot is and how long you have noticed it.',
    questions: [
      {
        id: 'body_location',
        prompt: 'Where on your body is the spot?',
        options: [
          { value: 'head_neck', label: 'Head or neck' },
          { value: 'trunk', label: 'Chest, back, or abdomen' },
          { value: 'upper_extremity', label: 'Arm or hand' },
          { value: 'lower_extremity', label: 'Leg or foot' },
          { value: 'other', label: 'Somewhere else' },
        ],
      },
      {
        id: 'duration',
        prompt: 'How long have you noticed it?',
        options: [
          { value: 'under_1_month', label: 'Less than a month' },
          { value: '1_to_12_months', label: '1 to 12 months' },
          { value: 'over_1_year', label: 'More than a year' },
          { value: 'not_sure', label: 'Not sure' },
        ],
      },
    ],
  },
  {
    title: 'Changes and warning signs',
    description: 'Warning signs, recent changes, and family history help describe the spot.',
    questions: [
      {
        id: 'rapid_change',
        prompt: 'Has it changed in size, shape, or color recently?',
        options: YES_NO_UNSURE,
      },
      { id: 'bleeding', prompt: 'Does it bleed or crust over?', options: YES_NO_UNSURE },
      { id: 'itching', prompt: 'Does it itch?', options: YES_NO_UNSURE },
      { id: 'pain', prompt: 'Is it painful or tender?', options: YES_NO_UNSURE },
      {
        id: 'family_history',
        prompt: 'Has a close family member had skin cancer?',
        options: YES_NO_UNSURE,
      },
    ],
  },
];

export const QUESTIONNAIRE_COPY = {
  eyebrow: 'QUESTIONNAIRE',
  continueLabel: 'Continue',
  optionalHint: 'Every question is optional. Tap a selected answer again to clear it.',
  unavailableTitle: 'Answers here are practice only',
  unavailableBody:
    'Answers on this tab are not scored, saved, or sent anywhere. To get a result, start an image analysis: after you choose a photo, these same questions are asked and sent with it.',
  startImageAnalysisLabel: 'Start an image analysis',
  startOverLabel: 'Clear answers and start over',
} as const;
