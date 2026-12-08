import { router } from 'expo-router';

import { IconButton } from '@/components/ui/icon-button';
import { ProjectFooter } from '@/components/ui/project-footer';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { AccountAppearanceOptions } from '@/features/account/components/account-appearance-options';
import { AccountDataSection } from '@/features/account/components/account-data-section';
import { AccountDeleteLink } from '@/features/account/components/account-delete-link';
import { AccountProfileHeader } from '@/features/account/components/account-profile-header';
import { AccountSettingsSection } from '@/features/account/components/account-settings-section';
import { AccountSignInCard } from '@/features/account/components/account-sign-in-card';
import { AccountSignOutCard } from '@/features/account/components/account-sign-out-card';

export default function AccountScreen() {
  return (
    <ScreenScrollView>
      <ScreenHeader
        title="Your account"
        variant="page"
        trailing={
          <IconButton
            variant="plain"
            icon="circleHelp"
            accessibilityLabel="About SkinAI"
            onPress={() => router.push('/about')}
          />
        }
      />

      <AccountProfileHeader />
      <AccountSignInCard />
      <AccountSettingsSection />
      <AccountAppearanceOptions />
      <AccountDataSection />
      <AccountSignOutCard />
      <AccountDeleteLink />
      <ProjectFooter />
    </ScreenScrollView>
  );
}
