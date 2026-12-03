import { router } from 'expo-router';

import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';

/** Entry point to sign in or create an account from the account screen. */
export function AccountSignInCard() {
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
