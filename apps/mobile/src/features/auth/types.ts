export type AuthErrorCode =
  | 'auth_unavailable'
  | 'invalid_credentials'
  | 'email_in_use'
  | 'weak_password'
  | 'email_confirmation_required'
  | 'network'
  | 'unknown';

export type AuthResult = { ok: true } | { ok: false; error: AuthErrorCode };

export type SignInRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = SignInRequest & {
  firstName?: string;
  lastName?: string;
};

/**
 * The one boundary between the app and the identity provider. Screens and hooks
 * depend on this type only, so the provider can change without touching UI code.
 */
export type AuthService = {
  signIn: (request: SignInRequest) => Promise<AuthResult>;
  register: (request: RegisterRequest) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
};
