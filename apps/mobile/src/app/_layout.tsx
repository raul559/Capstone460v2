import * as SplashScreen from 'expo-splash-screen';

import { RootLayoutContent } from '@/components/root-layout-content';
import { AuthSessionProvider } from '@/providers/auth-session';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemePreferenceProvider>
      <AuthSessionProvider>
        <RootLayoutContent />
      </AuthSessionProvider>
    </ThemePreferenceProvider>
  );
}
