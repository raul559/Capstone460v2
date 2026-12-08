import { router, useLocalSearchParams } from 'expo-router';

import { Card } from '@/components/ui/card';
import { NoticeCard } from '@/components/ui/notice-card';
import { ROUTE_NOTICES } from '@/constants/route-notices';
import { PillButton } from '@/components/ui/pill-button';
import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';
import { useMyAccount } from '@/features/account/hooks/use-my-account';
import { describeSignedInUser } from '@/features/account/utils/describe-signed-in-user';
import { useAuthSession } from '@/providers/auth-session';

/** Signed-out: entry to sign in or create an account. Signed-in: who is signed in. */
export function AccountSignInCard() {
  const { status, email } = useAuthSession();
  const account = useMyAccount();
  const { notice } = useLocalSearchParams<{ notice?: string }>();

  if (status === 'loading') return null;

  if (status === 'signed_in') {
    return (
      <>
        <Card>
          <SectionHeading
            title="Signed in"
            description={describeSignedInUser(email, account.data, account.isError)}
          />
        </Card>
        {notice === ROUTE_NOTICES.nameNotSaved ? (
          <NoticeCard title="Your account is ready">
            Your name couldn&apos;t be saved right now. Your account works without it.
          </NoticeCard>
        ) : null}
      </>
    );
  }

  return (
    <Card>
      <SectionHeading
        title="Save your analyses to an account"
        description="Sign in or create an account to keep your history across devices."
      />
      <PillButton label="Sign in" icon="arrowRight" onPress={() => router.push('/login')} />
      <TextLink label="Create an account" onPress={() => router.push('/register')} />
    </Card>
  );
}
