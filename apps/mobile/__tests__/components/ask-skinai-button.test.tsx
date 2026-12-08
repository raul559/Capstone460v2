import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { router } from 'expo-router';

import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

async function renderFrame(props: Partial<Parameters<typeof ScreenScrollView>[0]> = {}) {
  await render(
    <ThemePreferenceProvider>
      <ScreenScrollView {...props}>
        <Text>content</Text>
      </ScreenScrollView>
    </ThemePreferenceProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

it('shows the Ask SkinAI bubble on every screen by default and opens a general chat', async () => {
  await renderFrame();

  await fireEvent.press(screen.getByLabelText('Ask SkinAI'));

  expect(router.push).toHaveBeenCalledWith({ pathname: '/chat', params: {} });
});

it('opens the chat with the screen context when one is given', async () => {
  await renderFrame({ chatParams: { analysisId: 'abc' } });

  await fireEvent.press(screen.getByLabelText('Ask SkinAI'));

  expect(router.push).toHaveBeenCalledWith({ pathname: '/chat', params: { analysisId: 'abc' } });
});

it('can be turned off, e.g. on the sign-in screen', async () => {
  await renderFrame({ showAskButton: false });

  expect(screen.queryByLabelText('Ask SkinAI')).toBeNull();
});
