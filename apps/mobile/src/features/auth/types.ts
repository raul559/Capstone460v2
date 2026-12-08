export type AuthErrorCode =
  | 'auth_unavailable'
  | 'invalid_credentials'
  | 'email_in_use'
  | 'weak_password'
  | 'email_confirmation_required'
  | 'wrong_current_password'
  | 'same_password'
  | 'reauthentication_needed'
  | 'not_signed_in'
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

export type ChangePasswordRequest = {
  currentPassword: string;
  newPassword: string;
};

/**
 * The one boundary between the app and the identity provider. Screens and hooks
 * depend on this type only, so the provider can change without touching UI code.
 */
export type AuthService = {
  signIn: (request: SignInRequest) => Promise<AuthResult>;
  register: (request: RegisterRequest) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  /** Re-checks the current password, then sets the new one. */
  changePassword: (request: ChangePasswordRequest) => Promise<AuthResult>;
  /** Ends every session except the one on this device. */
  signOutOtherDevices: () => Promise<AuthResult>;
};
