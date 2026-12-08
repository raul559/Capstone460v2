/**
 * Web build only. SecureStore does not exist in browsers, so supabase-js falls
 * back to its default browser storage (localStorage), the standard approach for
 * web apps. The web build is a development preview; devices use the encrypted
 * native storage in auth-session-storage.ts.
 */
export const authSessionStorage = undefined;
