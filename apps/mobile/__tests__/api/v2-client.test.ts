import { z } from 'zod';

import { ApiError, requestV2 } from '@/api/v2-client';

const schema = z.object({ ok: z.literal(true) });
const fetchMock = jest.fn();

beforeAll(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});
beforeEach(() => fetchMock.mockReset());

function respond(status: number, body: unknown) {
  fetchMock.mockResolvedValue({ ok: status < 400, status, json: async () => body });
}

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    return error instanceof ApiError ? error.code : 'not-an-ApiError';
  }
}

describe('requestV2', () => {
  it('sends the bearer token and returns the validated body', async () => {
    respond(200, { ok: true });

    await expect(requestV2('/me', { accessToken: 'token-123', schema })).resolves.toEqual({
      ok: true,
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/v2\/me$/);
    expect(init.headers.Authorization).toBe('Bearer token-123');
  });

  it('sends a JSON body for PUT requests', async () => {
    respond(200, { ok: true });

    await requestV2('/me/profile', { method: 'PUT', body: { a: 1 }, accessToken: 't', schema });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('PUT');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.body).toBe('{"a":1}');
  });

  it.each([
    [401, 'unauthorized'],
    [422, 'validation_error'],
    [503, 'service_unavailable'],
    [500, 'unknown'],
  ])('maps HTTP %i to %s', async (status, code) => {
    respond(status, { error: { code: 'x', message: 'server text never shown' } });

    expect(await codeOf(requestV2('/me', { accessToken: 't', schema }))).toBe(code);
  });

  it('rejects a response that does not match the schema', async () => {
    respond(200, { ok: 'yes' });

    expect(await codeOf(requestV2('/me', { accessToken: 't', schema }))).toBe('invalid_response');
  });

  it('reports network failures as network errors', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));

    expect(await codeOf(requestV2('/me', { accessToken: 't', schema }))).toBe('network');
  });
});
