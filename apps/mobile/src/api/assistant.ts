import { z } from 'zod';

import { ASSISTANT_REQUEST_TIMEOUT_MS } from '@/api/config';
import { requestV2 } from '@/api/v2-client';

// Mirrors services/api/app/schemas/assistant.py.
export const MAX_HISTORY_TURNS = 12;

const replySchema = z.object({
  reply: z.string().min(1),
  provider: z.string(),
  model: z.string(),
  prompt_version: z.string(),
});

export type AssistantReply = z.infer<typeof replySchema>;

export type AssistantTurn = { role: 'user' | 'assistant'; text: string };

/** What the conversation is about. Never a result: the server loads it by id. */
export type AssistantSubject = { analysisId?: string; condition?: string };

/** Asks the SkinAI assistant one question, with the recent conversation. */
export function sendAssistantMessage(
  accessToken: string,
  message: string,
  history: AssistantTurn[],
  subject: AssistantSubject,
): Promise<AssistantReply> {
  return requestV2('/assistant/messages', {
    method: 'POST',
    accessToken,
    body: {
      message,
      history: history.slice(-MAX_HISTORY_TURNS),
      ...(subject.analysisId ? { analysis_id: subject.analysisId } : {}),
      ...(subject.condition ? { condition: subject.condition } : {}),
    },
    schema: replySchema,
    timeoutMs: ASSISTANT_REQUEST_TIMEOUT_MS,
  });
}
