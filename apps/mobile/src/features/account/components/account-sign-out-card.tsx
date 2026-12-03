import { useState } from 'react';

import { NoticeCard } from '@/components/ui/notice-card';
import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';
import { AUTH_ERROR_MESSAGES, AUTH_NOTICE_TITLE } from '@/features/auth/constants';
import { authService } from '@/features/auth/services/auth-service';
import { useAuthSession } from '@/providers/auth-session';

/** Shown only while signed in, so it never pretends to end a session that does not exist. */
export function AccountSignOutCard() {
  const { status } = useAuthSession();
  const [error, setError] = useState<string>();

  if (status !== 'signed_in') return null;

  async function signOut() {
    setError(undefined);
    const result = await authService.signOut();
    if (!result.ok) setError(AUTH_ERROR_MESSAGES[result.error]);
  }

  return (
    <>
      <AccountListCard>
        <AccountRow icon="logOut" title="Sign out" onPress={signOut} />
      </AccountListCard>
      {error ? <NoticeCard title={AUTH_NOTICE_TITLE}>{error}</NoticeCard> : null}
    </>
  );
}
