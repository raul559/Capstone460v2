import { MAX_HISTORY_TURNS, sendAssistantMessage } from '@/api/assistant';
import { ApiError } from '@/api/v2-client';

const fetchMock = jest.fn();
beforeAll(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});
beforeEach(() => fetchMock.mockReset());

function respond(status: number, body: unknown) {
  fetchMock.mockResolvedValue({ ok: status < 400, status, json: async () => body });
}

const REPLY = { reply: 'Hi', provider: 'gemini', model: 'm', prompt_version: 'assistant-v1' };

it('posts the question, recent history, and subject id, never a result', async () => {
  respond(200, REPLY);
  const history = Array.from({ length: 20 }, (_, i) => ({ role: 'user' as const, text: `t${i}` }));

  await expect(sendAssistantMessage('tok', 'Q', history, { analysisId: 'a1' })).resolves.toEqual(REPLY);

  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toMatch(/\/api\/v2\/assistant\/messages$/);
  expect(init.method).toBe('POST');
  expect(init.headers.Authorization).toBe('Bearer tok');
  const body = JSON.parse(init.body);
  expect(body.message).toBe('Q');
  expect(body.analysis_id).toBe('a1');
  expect(body).not.toHaveProperty('condition');
  expect(body).not.toHaveProperty('risk_level');
  expect(body.history).toHaveLength(MAX_HISTORY_TURNS);
  expect(body.history.at(-1).text).toBe('t19');
});

it('reads assistant_unavailable from a 503 body', async () => {
  respond(503, { error: { code: 'assistant_unavailable', message: 'x' } });

  const error = await sendAssistantMessage('tok', 'Q', [], {}).catch((e: unknown) => e);

  expect((error as ApiError).code).toBe('assistant_unavailable');
});
