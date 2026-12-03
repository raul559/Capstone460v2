import * as SplashScreen from 'expo-splash-screen';

import { RootLayoutContent } from '@/components/root-layout-content';
import { AuthSessionProvider } from '@/providers/auth-session';
import { AppQueryClientProvider } from '@/providers/query-client';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemePreferenceProvider>
      <AppQueryClientProvider>
        <AuthSessionProvider>
          <RootLayoutContent />
        </AuthSessionProvider>
      </AppQueryClientProvider>
    </ThemePreferenceProvider>
  );
}
