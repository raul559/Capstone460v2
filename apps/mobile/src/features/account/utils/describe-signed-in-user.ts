import type { MyAccount } from '@/api/me';

/** One sentence naming who is signed in, falling back to the email when no name exists. */
export function describeSignedInUser(
  email: string | null,
  account: MyAccount | undefined,
  accountFailed: boolean,
): string {
  const name = [account?.first_name, account?.last_name].filter(Boolean).join(' ');
  const who = name && email ? `${name} (${email})` : name || email;
  const signedIn = who ? `You're signed in as ${who}.` : "You're signed in.";

  return accountFailed ? `${signedIn} Your profile couldn't be loaded right now.` : signedIn;
}
