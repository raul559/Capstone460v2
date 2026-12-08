import type { z } from 'zod';

import { API_REQUEST_TIMEOUT_MS, API_V2_BASE_URL } from '@/api/config';

export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'not_found'
  | 'validation_error'
  | 'service_unavailable'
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
  422: 'validation_error',
  503: 'service_unavailable',
};

type RequestOptions<T> = {
  method?: 'GET' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Omit only for public endpoints such as the data notice. */
  accessToken?: string;
  /** Every response is validated at the boundary before the app trusts it. */
  schema: z.ZodType<T>;
};

/** The single client for /api/v2: base URL, timeout, bearer token, and error mapping. */
export async function requestV2<T>(
  path: string,
  { method = 'GET', body, accessToken, schema }: RequestOptions<T>,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_V2_BASE_URL}/api/v2${path}`, {
      method,
      headers: {
        ...(accessToken === undefined ? {} : { Authorization: `Bearer ${accessToken}` }),
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timeout);
  }

  return parseResponse(response, schema);
}

/** Maps HTTP failures to typed codes, then validates the body against the schema. */
async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  if (!response.ok) {
    throw new ApiError(CODE_BY_STATUS[response.status] ?? 'unknown', response.status);
  }

  // 204 No Content (e.g. DELETE) has no body; the schema is then z.undefined().
  const body = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError('invalid_response', response.status);
  }
  return parsed.data;
}
