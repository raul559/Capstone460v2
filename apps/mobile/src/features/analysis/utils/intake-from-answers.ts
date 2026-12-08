import { z } from 'zod';

import type { AnalysisIntake } from '@/api/analyses';

const symptom = z.enum(['yes', 'no', 'not_sure']);

// Validates the questionnaire's answers against the API contract before upload.
// Questionnaire ids are mapped to API names here (sex -> sex_at_birth,
// duration -> duration_range); every other id already matches.
const intakeSchema = z.object({
  rapid_change: symptom,
  bleeding: symptom,
  itching: symptom,
  pain: symptom,
  family_history: symptom.optional(),
  age_range: z.enum(['under_30', '30_49', '50_69', '70_plus', 'prefer_not_to_say']).optional(),
  sex_at_birth: z.enum(['female', 'male', 'prefer_not_to_say']).optional(),
  body_location: z
    .enum(['head_neck', 'trunk', 'upper_extremity', 'lower_extremity', 'other'])
    .optional(),
  duration_range: z.enum(['under_1_month', '1_to_12_months', 'over_1_year', 'not_sure']).optional(),
}) satisfies z.ZodType<AnalysisIntake>;

/** The symptom questions the API requires; an unanswered one is never assumed to be "no". */
export const REQUIRED_SYMPTOMS = ['rapid_change', 'bleeding', 'itching', 'pain'] as const;
export type RequiredSymptom = (typeof REQUIRED_SYMPTOMS)[number];

export type IntakeResult =
  | { ok: true; intake: AnalysisIntake }
  | { ok: false; missing: RequiredSymptom[] };

/** Builds the API intake from questionnaire answers, or lists the required answers still missing. */
export function intakeFromAnswers(answers: Readonly<Record<string, string>>): IntakeResult {
  const missing = REQUIRED_SYMPTOMS.filter((id) => answers[id] === undefined);
  if (missing.length > 0) return { ok: false, missing };

  const { sex, duration, ...rest } = answers;
  const parsed = intakeSchema.safeParse({
    ...rest,
    ...(sex === undefined ? {} : { sex_at_birth: sex }),
    ...(duration === undefined ? {} : { duration_range: duration }),
  });
  // Every value comes from the questionnaire's own options, so a failure here
  // means the options and the API contract drifted apart: treat the required
  // fields as unanswered rather than send a guess.
  if (!parsed.success) return { ok: false, missing: [...REQUIRED_SYMPTOMS] };
  return { ok: true, intake: parsed.data };
}
