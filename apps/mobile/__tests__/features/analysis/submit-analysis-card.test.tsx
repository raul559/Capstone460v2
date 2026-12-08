import { fireEvent, render, screen } from '@testing-library/react-native';

import { SubmitAnalysisCard } from '@/features/analysis/components/intake/submit-analysis-card';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

const READY = {
  ok: true,
  intake: { rapid_change: 'yes', bleeding: 'no', itching: 'no', pain: 'no' },
} as const;

async function renderCard(props: Partial<Parameters<typeof SubmitAnalysisCard>[0]> = {}) {
  const onSubmit = jest.fn();
  await render(
    <ThemePreferenceProvider>
      <SubmitAnalysisCard
        intake={READY}
        isSubmitting={false}
        errorMessage={null}
        onSubmit={onSubmit}
        {...props}
      />
    </ThemePreferenceProvider>,
  );
  return onSubmit;
}

it('submits when the required answers are present', async () => {
  const onSubmit = await renderCard();

  await fireEvent.press(screen.getByText('Analyze photo'));

  expect(onSubmit).toHaveBeenCalledTimes(1);
});

it('names the missing required answers and does not submit', async () => {
  const onSubmit = await renderCard({ intake: { ok: false, missing: ['itching'] } });

  expect(screen.getByText('A few answers are still needed')).toBeTruthy();
  expect(screen.getByText(/Itching/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Analyze photo'));
  expect(onSubmit).not.toHaveBeenCalled();
});

it('shows a failure as a failure, with its message', async () => {
  await renderCard({ errorMessage: 'Photo analysis is temporarily unavailable.' });

  expect(screen.getByText("Couldn't analyze the photo")).toBeTruthy();
  expect(screen.getByText('Photo analysis is temporarily unavailable.')).toBeTruthy();
});
