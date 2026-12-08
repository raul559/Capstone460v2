import { Platform } from 'react-native';
import { z } from 'zod';

import { ANALYSIS_REQUEST_TIMEOUT_MS } from '@/api/config';
import { requestV2 } from '@/api/v2-client';

// Mirrors services/api/app/schemas/analysis.py.
const statusSchema = z.enum(['pending', 'processing', 'completed', 'failed']);
const riskLevelSchema = z.enum(['high_risk', 'moderate_risk', 'low_risk', 'clinician_review']);

const summarySchema = z.object({
  id: z.uuid(),
  status: statusSchema,
  created_at: z.string(),
  completed_at: z.string().nullable(),
  risk_level: riskLevelSchema.nullable(),
  has_image: z.boolean(),
});

const pageSchema = z.object({
  items: z.array(summarySchema),
  next_cursor: z.string().nullable(),
});

const predictionSchema = z.object({
  label: z.enum(['akiec', 'bcc', 'bkl', 'df', 'mel', 'nv', 'vasc']),
  rank: z.number().int(),
  probability: z.number().min(0).max(1),
});

const detailSchema = z.object({
  id: z.uuid(),
  status: statusSchema,
  created_at: z.string(),
  completed_at: z.string().nullable(),
  risk_level: riskLevelSchema.nullable(),
  failure_code: z.string().nullable(),
  model_version: z.string().nullable(),
  rule_set_version: z.string().nullable(),
  preprocessing_version: z.string().nullable(),
  predictions: z.array(predictionSchema),
});

// https only: z.url() alone would accept javascript: or data: links.
const imageLinkSchema = z.object({
  url: z.url({ protocol: /^https$/ }),
  expires_at: z.string(),
});

type SymptomAnswer = 'yes' | 'no' | 'not_sure';

/**
 * Mirrors services/api/app/schemas/analysis_request.py (IntakeForm). The four
 * symptoms are required so an unanswered one never silently becomes "no";
 * optional fields are left out when skipped, never filled in.
 */
export type AnalysisIntake = {
  rapid_change: SymptomAnswer;
  bleeding: SymptomAnswer;
  itching: SymptomAnswer;
  pain: SymptomAnswer;
  family_history?: SymptomAnswer;
  age_range?: 'under_30' | '30_49' | '50_69' | '70_plus' | 'prefer_not_to_say';
  sex_at_birth?: 'female' | 'male' | 'prefer_not_to_say';
  body_location?: 'head_neck' | 'trunk' | 'upper_extremity' | 'lower_extremity' | 'other';
  duration_range?: 'under_1_month' | '1_to_12_months' | 'over_1_year' | 'not_sure';
};

/** The photo as React Native's FormData expects it: a local file URI. */
export type AnalysisPhoto = { uri: string; name: string; type: string };

export type AnalysisStatus = z.infer<typeof statusSchema>;
export type AnalysisSummary = z.infer<typeof summarySchema>;
export type AnalysisPage = z.infer<typeof pageSchema>;
export type AnalysisDetail = z.infer<typeof detailSchema>;
export type ImageLink = z.infer<typeof imageLinkSchema>;

export const ANALYSES_QUERY_KEY = ['analyses'] as const;
export const analysisHistoryQueryKey = () => [...ANALYSES_QUERY_KEY, 'list'] as const;
export const analysisQueryKey = (id: string) => [...ANALYSES_QUERY_KEY, id] as const;
export const analysisImageQueryKey = (id: string) => [...ANALYSES_QUERY_KEY, id, 'image'] as const;

/** One page of the signed-in user's history, newest first. */
export function fetchAnalysisPage(accessToken: string, cursor?: string): Promise<AnalysisPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
  return requestV2(`/analyses${query}`, { accessToken, schema: pageSchema });
}

export function fetchAnalysis(accessToken: string, id: string): Promise<AnalysisDetail> {
  return requestV2(`/analyses/${encodeURIComponent(id)}`, { accessToken, schema: detailSchema });
}

/** A short-lived photo link. Keep it in memory only; never store or share it. */
export function fetchAnalysisImage(accessToken: string, id: string): Promise<ImageLink> {
  return requestV2(`/analyses/${encodeURIComponent(id)}/image`, {
    accessToken,
    schema: imageLinkSchema,
  });
}

export function deleteAnalysis(accessToken: string, id: string): Promise<undefined> {
  return requestV2(`/analyses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    accessToken,
    schema: z.undefined(),
  });
}

/**
 * Uploads the photo and intake and returns the saved analysis (completed or
 * failed). Reuse the same idempotencyKey when retrying one submission so the
 * server returns the existing analysis instead of creating a second one.
 */
export async function createAnalysis(
  accessToken: string,
  photo: AnalysisPhoto,
  intake: AnalysisIntake,
  idempotencyKey: string,
): Promise<AnalysisDetail> {
  const form = new FormData();
  await appendPhoto(form, photo);
  for (const [field, value] of Object.entries(intake)) {
    if (value !== undefined) form.append(field, value);
  }
  return requestV2('/analyses', {
    method: 'POST',
    body: form,
    headers: { 'Idempotency-Key': idempotencyKey },
    accessToken,
    schema: detailSchema,
    timeoutMs: ANALYSIS_REQUEST_TIMEOUT_MS,
  });
}

/**
 * iOS and Android read { uri, name, type } as a file part. A browser's FormData
 * would send that object as the text "[object Object]" (the server then answers
 * 422 for a missing image), so on web the photo's blob: or data: URI is read
 * into a real Blob first. The URI is always local, never a remote address.
 */
async function appendPhoto(form: FormData, photo: AnalysisPhoto): Promise<void> {
  if (Platform.OS !== 'web') {
    // The DOM FormData type does not know React Native's file-part shape.
    form.append('image', photo as unknown as Blob);
    return;
  }
  const blob = await (await fetch(photo.uri)).blob();
  form.append('image', new Blob([blob], { type: blob.type || photo.type }), photo.name);
}
