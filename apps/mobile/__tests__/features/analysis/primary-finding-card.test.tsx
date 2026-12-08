import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { PrimaryFindingCard } from '@/features/analysis/components/results/primary-finding-card';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

async function renderCard() {
  await render(
    <ThemePreferenceProvider>
      <PrimaryFindingCard prediction={{ label: 'MEL', confidence: 0.82 }} riskScore="high_risk" />
    </ThemePreferenceProvider>,
  );
}

describe('PrimaryFindingCard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('keeps the not-a-diagnosis disclaimer visible', async () => {
    await renderCard();

    expect(screen.getByText('Preliminary AI finding · Not a diagnosis')).toBeTruthy();
  });

  it('opens Learn More for the predicted condition code', async () => {
    await renderCard();

    fireEvent.press(screen.getByRole('link', { name: 'Learn more about this condition' }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/learn-more', params: { code: 'mel' } });
  });
});
