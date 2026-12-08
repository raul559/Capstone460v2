import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AUTH_ERROR_MESSAGES, SIGN_IN_COPY } from '@/features/auth/constants';
import SignInScreen from '@/features/auth/screens/sign-in-screen';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => false },
}));

// The screen test covers UI behavior; it must never reach the live Supabase project.
jest.mock('@/features/auth/services/auth-service', () => ({
  authService: {
    signIn: jest.fn().mockResolvedValue({ ok: false, error: 'auth_unavailable' }),
    register: jest.fn(),
    signOut: jest.fn(),
  },
}));

// Fixed frame so SafeAreaView renders synchronously in tests.
const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderSignIn() {
  await render(
    <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
      <ThemePreferenceProvider>
        <SignInScreen />
      </ThemePreferenceProvider>
    </SafeAreaProvider>,
  );
}

describe('SignInScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows validation messages instead of submitting an empty form', async () => {
    await renderSignIn();

    await fireEvent.press(screen.getByRole('button', { name: SIGN_IN_COPY.submit }));

    expect(await screen.findByText('Enter a valid email address.')).toBeOnTheScreen();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('reports that accounts are unavailable and never navigates as if signed in', async () => {
    await renderSignIn();

    await fireEvent.changeText(screen.getByLabelText('Email'), 'ada@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'correct-horse');
    await fireEvent.press(screen.getByRole('button', { name: SIGN_IN_COPY.submit }));

    expect(await screen.findByText(AUTH_ERROR_MESSAGES.auth_unavailable)).toBeOnTheScreen();
    expect(router.replace).not.toHaveBeenCalled();
  });
});
