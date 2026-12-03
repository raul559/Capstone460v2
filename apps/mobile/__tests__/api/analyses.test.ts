import { deleteAnalysis, fetchAnalysis, fetchAnalysisImage, fetchAnalysisPage } from '@/api/analyses';
import { ApiError } from '@/api/v2-client';

const ID = '3f1c2a4e-8b7d-4e6f-9a1b-2c3d4e5f6a7b';
const fetchMock = jest.fn();

beforeAll(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});
beforeEach(() => fetchMock.mockReset());

function respond(status: number, body?: unknown) {
  fetchMock.mockResolvedValue({ ok: status < 400, status, json: async () => body });
}

function lastRequest(): { url: string; init: RequestInit & { headers: Record<string, string> } } {
  const [url, init] = fetchMock.mock.calls.at(-1);
  return { url, init };
}

it('requests the next page with the opaque cursor, URL-encoded', async () => {
  respond(200, { items: [], next_cursor: null });

  await fetchAnalysisPage('token', 'abc+/=');

  expect(lastRequest().url).toMatch(/\/api\/v2\/analyses\?cursor=abc%2B%2F%3D$/);
  expect(lastRequest().init.headers.Authorization).toBe('Bearer token');
});

it('rejects a detail response that does not match the contract', async () => {
  respond(200, { id: ID, status: 'completed', risk_level: 'definitely_fine' });

  await expect(fetchAnalysis('token', ID)).rejects.toMatchObject({ code: 'invalid_response' });
});

it('maps a 404 to not_found so the screen can say the analysis is gone', async () => {
  respond(404, { error: { code: 'analysis_not_found', message: 'x' } });

  const error = await fetchAnalysis('token', ID).catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(ApiError);
  expect((error as ApiError).code).toBe('not_found');
});

it('only accepts a real URL for the photo link', async () => {
  respond(200, { url: 'javascript:alert(1)', expires_at: '2026-12-03T18:10:00Z' });

  await expect(fetchAnalysisImage('token', ID)).rejects.toMatchObject({
    code: 'invalid_response',
  });
});

it('deletes with DELETE and accepts the empty 204 response', async () => {
  respond(204);

  await expect(deleteAnalysis('token', ID)).resolves.toBeUndefined();
  expect(lastRequest().init.method).toBe('DELETE');
});

it('accepts an https signed link', async () => {
  const url = `https://ref.supabase.co/storage/v1/object/sign/lesion-images/analyses/${ID}/original.jpg?token=t`;
  respond(200, { url, expires_at: '2026-12-03T18:10:00Z' });

  await expect(fetchAnalysisImage('token', ID)).resolves.toMatchObject({ url });
});
