import { z } from 'zod';

import { requestV2 } from '@/api/v2-client';

// Mirrors services/api/app/schemas/me.py (MeResponse).
const myAccountSchema = z.object({
  id: z.uuid(),
  role: z.enum(['patient', 'clinician', 'admin']),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
});

export type MyAccount = z.infer<typeof myAccountSchema>;

/** TanStack Query key for the signed-in user's account, shared by every feature. */
export const MY_ACCOUNT_QUERY_KEY = ['me'] as const;

export type ProfileNames = {
  firstName?: string;
  lastName?: string;
};

/** The signed-in user's account; the API creates the user record on first call. */
export function fetchMyAccount(accessToken: string): Promise<MyAccount> {
  return requestV2('/me', { accessToken, schema: myAccountSchema });
}

/** Replace the signed-in user's optional first and last name. */
export function saveMyProfile(accessToken: string, names: ProfileNames): Promise<MyAccount> {
  return requestV2('/me/profile', {
    method: 'PUT',
    accessToken,
    body: { first_name: names.firstName ?? null, last_name: names.lastName ?? null },
    schema: myAccountSchema,
  });
}
