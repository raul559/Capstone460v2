import {
  createAnalysis,
  deleteAnalysis,
  fetchAnalysis,
  fetchAnalysisImage,
  fetchAnalysisPage,
} from '@/api/analyses';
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

describe('createAnalysis', () => {
  const photo = { uri: 'file:///photo.jpg', name: 'skin-image.jpg', type: 'image/jpeg' };
  const intake = {
    rapid_change: 'yes',
    bleeding: 'no',
    itching: 'not_sure',
    pain: 'no',
    age_range: '30_49',
    sex_at_birth: undefined,
  } as const;
  const completed = {
    id: ID,
    status: 'completed',
    created_at: '2026-12-08T10:00:00Z',
    completed_at: '2026-12-08T10:00:05Z',
    risk_level: 'high_risk',
    failure_code: null,
    model_version: 'resnet50-v4',
    rule_set_version: 'cf-rules-v1',
    preprocessing_version: 'preproc-v1',
    predictions: [{ label: 'mel', rank: 1, probability: 0.8 }],
  };

  it('posts the photo and answered fields as multipart with the idempotency key', async () => {
    respond(201, completed);

    await expect(createAnalysis('token', photo, intake, 'key-1')).resolves.toMatchObject({
      status: 'completed',
      risk_level: 'high_risk',
    });

    const { url, init } = lastRequest();
    expect(url).toMatch(/\/api\/v2\/analyses$/);
    expect(init.method).toBe('POST');
    expect(init.headers['Idempotency-Key']).toBe('key-1');
    expect(init.headers['Content-Type']).toBeUndefined();
    const form = init.body as FormData;
    expect(form.get('rapid_change')).toBe('yes');
    expect(form.get('itching')).toBe('not_sure');
    expect(form.get('age_range')).toBe('30_49');
    expect(form.has('sex_at_birth')).toBe(false);
    expect(form.has('image')).toBe(true);
  });

  it('on web, attaches the photo as a real file instead of an object', async () => {
    const { Platform } = jest.requireActual<typeof import('react-native')>('react-native');
    const original = Platform.OS;
    Platform.OS = 'web';
    const photoBlob = new Blob(['jpeg-bytes'], { type: 'image/jpeg' });
    fetchMock
      .mockResolvedValueOnce({ blob: async () => photoBlob })
      .mockResolvedValueOnce({ ok: true, status: 201, json: async () => completed });

    try {
      await createAnalysis('token', photo, intake, 'key-1');
    } finally {
      Platform.OS = original;
    }

    expect(fetchMock.mock.calls[0][0]).toBe(photo.uri);
    const image = (lastRequest().init.body as FormData).get('image');
    expect(image).toBeInstanceOf(Blob);
    expect((image as File).name).toBe('skin-image.jpg');
  });

  it.each([
    [422, 'invalid_image', 'invalid_image'],
    [422, 'validation_error', 'validation_error'],
    [503, 'model_unavailable', 'model_unavailable'],
    [503, 'service_unavailable', 'service_unavailable'],
    [413, 'image_too_large', 'image_too_large'],
    [415, 'unsupported_image_type', 'unsupported_image_type'],
  ])('maps HTTP %i with server code %s to %s', async (status, serverCode, expected) => {
    respond(status, { error: { code: serverCode, message: 'never shown' } });

    const error = await createAnalysis('token', photo, intake, 'key-1').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(expected);
  });

  it('ignores server codes it does not know and falls back to the status', async () => {
    respond(422, { error: { code: 'made_up_code', message: 'x' } });

    const error = await createAnalysis('token', photo, intake, 'key-1').catch((e: unknown) => e);

    expect((error as ApiError).code).toBe('validation_error');
  });
});
