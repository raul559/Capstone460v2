import { z } from 'zod';

/** Matches the database limit on app.user_profiles names (DATA_MODEL.md). */
export const NAME_MAX_LENGTH = 100;

export const NAME_TOO_LONG_MESSAGE = `Use at most ${NAME_MAX_LENGTH} characters.`;

/**
 * An optional first or last name: trimmed, capped at the database limit, and
 * blank input becomes undefined (no name), never an empty string. Shared by
 * sign-up and Personal details so both enforce the same rule.
 */
export const optionalNameSchema = z
  .string()
  .trim()
  .max(NAME_MAX_LENGTH, { error: NAME_TOO_LONG_MESSAGE })
  .transform((name) => (name === '' ? undefined : name));
