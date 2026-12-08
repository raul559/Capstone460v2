import { intakeFromAnswers } from '@/features/analysis/utils/intake-from-answers';

const SYMPTOMS = { rapid_change: 'yes', bleeding: 'no', itching: 'not_sure', pain: 'no' };

it('maps questionnaire ids to the API field names and keeps answered values', () => {
  const result = intakeFromAnswers({
    ...SYMPTOMS,
    sex: 'female',
    duration: 'over_1_year',
    age_range: '50_69',
    body_location: 'trunk',
    family_history: 'yes',
  });

  expect(result).toEqual({
    ok: true,
    intake: {
      ...SYMPTOMS,
      sex_at_birth: 'female',
      duration_range: 'over_1_year',
      age_range: '50_69',
      body_location: 'trunk',
      family_history: 'yes',
    },
  });
});

it('leaves skipped optional questions out instead of filling them in', () => {
  const result = intakeFromAnswers(SYMPTOMS);

  expect(result).toEqual({ ok: true, intake: SYMPTOMS });
  expect(result.ok && 'sex_at_birth' in result.intake).toBe(false);
});

it('never treats an unanswered symptom as "no"', () => {
  const { pain: _pain, bleeding: _bleeding, ...partial } = SYMPTOMS;

  expect(intakeFromAnswers(partial)).toEqual({ ok: false, missing: ['bleeding', 'pain'] });
});

it('refuses values outside the API contract rather than sending a guess', () => {
  expect(intakeFromAnswers({ ...SYMPTOMS, age_range: '18_to_25' }).ok).toBe(false);
  expect(intakeFromAnswers({ ...SYMPTOMS, pain: 'maybe' }).ok).toBe(false);
});
