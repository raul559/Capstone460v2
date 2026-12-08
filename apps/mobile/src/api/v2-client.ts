import type { z } from 'zod';

import { API_REQUEST_TIMEOUT_MS, API_V2_BASE_URL } from '@/api/config';

export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'not_found'
  | 'validation_error'
  | 'service_unavailable'
  | 'image_too_large'
  | 'unsupported_image_type'
  | 'invalid_image'
  | 'model_unavailable'
  | 'assistant_unavailable'
  | 'timeout'
  | 'network'
  | 'invalid_response'
  | 'unknown';

/** Typed failure from the V2 API. Screens map `code` to user-safe text; never show raw text. */
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    readonly status?: number,
  ) {
    super(code);
    this.name = 'ApiError';
  }
}

const CODE_BY_STATUS: Record<number, ApiErrorCode> = {
  400: 'bad_request',
  401: 'unauthorized',
  404: 'not_found',
  413: 'image_too_large',
  415: 'unsupported_image_type',
  422: 'validation_error',
  503: 'service_unavailable',
};

// Server codes that share a status with another meaning (422 bad photo vs bad
// form, 503 model not loaded vs general outage). Only these are read from the
// body; the server's message text is never used.
const SPECIFIC_SERVER_CODES: ReadonlySet<ApiErrorCode> = new Set([
  'invalid_image',
  'model_unavailable',
  'assistant_unavailable',
]);

type RequestOptions<T> = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  /** A plain object is sent as JSON; FormData as multipart (photo uploads). */
  body?: unknown;
  headers?: Record<string, string>;
  /** Overrides the default timeout, e.g. for analyses that run the model. */
  timeoutMs?: number;
  /** Omit only for public endpoints such as the data notice. */
  accessToken?: string;
  /** Every response is validated at the boundary before the app trusts it. */
  schema: z.ZodType<T>;
};

/** The single client for /api/v2: base URL, timeout, bearer token, and error mapping. */
export async function requestV2<T>(
  path: string,
  {
    method = 'GET',
    body,
    headers = {},
    accessToken,
    schema,
    timeoutMs = API_REQUEST_TIMEOUT_MS,
  }: RequestOptions<T>,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const isMultipart = body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(`${API_V2_BASE_URL}/api/v2${path}`, {
      method,
      headers: {
        ...headers,
        ...(accessToken === undefined ? {} : { Authorization: `Bearer ${accessToken}` }),
        // Multipart sets its own Content-Type with the boundary; never set it here.
        ...(body === undefined || isMultipart ? {} : { 'Content-Type': 'application/json' }),
      },
      body: serializeBody(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timeout);
  }

  return parseResponse(response, schema);
}

function serializeBody(body: unknown): BodyInit | undefined {
  if (body === undefined) return undefined;
  return body instanceof FormData ? body : JSON.stringify(body);
}

/** Maps HTTP failures to typed codes, then validates the body against the schema. */
async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  if (!response.ok) {
    throw new ApiError(await errorCodeOf(response), response.status);
  }

  // 204 No Content (e.g. DELETE) has no body; the schema is then z.undefined().
  const body = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError('invalid_response', response.status);
  }
  return parsed.data;
}

async function errorCodeOf(response: Response): Promise<ApiErrorCode> {
  const body: unknown = await response.json().catch(() => undefined);
  const serverCode = (body as { error?: { code?: unknown } } | undefined)?.error?.code;
  if (typeof serverCode === 'string' && SPECIFIC_SERVER_CODES.has(serverCode as ApiErrorCode)) {
    return serverCode as ApiErrorCode;
  }
  return CODE_BY_STATUS[response.status] ?? 'unknown';
}
