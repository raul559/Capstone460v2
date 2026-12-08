import { z } from 'zod';

import { requestV2 } from '@/api/v2-client';

// Mirrors services/api/app/schemas/privacy.py.
const privacySectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  points: z.array(z.string()),
});

const privacyNoticeSchema = z.object({
  version: z.string(),
  updated_on: z.string(),
  applies_to: z.string(),
  at_a_glance: z.array(z.string()),
  sections: z.array(privacySectionSchema),
});

const myDataSchema = z.object({
  account_created_at: z.string(),
  role: z.string(),
  profile: z.object({ has_first_name: z.boolean(), has_last_name: z.boolean() }),
  analyses: z.object({
    total: z.number().int(),
    completed: z.number().int(),
    photos_stored: z.number().int(),
    questionnaires: z.number().int(),
  }),
  held_by_sign_in_provider: z.array(z.string()),
  deleted_data_purged_within_days: z.number().int(),
});

export type PrivacyNotice = z.infer<typeof privacyNoticeSchema>;
export type PrivacySection = z.infer<typeof privacySectionSchema>;
export type MyData = z.infer<typeof myDataSchema>;

export const PRIVACY_NOTICE_QUERY_KEY = ['privacy-notice'] as const;
export const MY_DATA_QUERY_KEY = ['me', 'data'] as const;

/** Public: readable before signing up. */
export function fetchPrivacyNotice(): Promise<PrivacyNotice> {
  return requestV2('/privacy', { schema: privacyNoticeSchema });
}

/** What SkinAI holds about the signed-in user, as facts and counts. */
export function fetchMyData(accessToken: string): Promise<MyData> {
  return requestV2('/me/data', { accessToken, schema: myDataSchema });
}
