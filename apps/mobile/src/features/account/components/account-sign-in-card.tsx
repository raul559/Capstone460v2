import { router } from 'expo-router';

import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';
import { useAuthSession } from '@/providers/auth-session';

/** Signed-out: entry to sign in or create an account. Signed-in: who is signed in. */
export function AccountSignInCard() {
  const { status, email } = useAuthSession();

  if (status === 'loading') return null;

  if (status === 'signed_in') {
    return (
      <Card>
        <SectionHeading
          title="Signed in"
          description={email ? `You're signed in as ${email}.` : "You're signed in."}
        />
      </Card>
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
