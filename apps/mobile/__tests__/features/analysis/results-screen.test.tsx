import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import type { AnalysisDetail } from '@/api/analyses';
import { useSavedAnalysis } from '@/features/analysis/hooks/use-saved-analysis';
import ResultsScreen from '@/features/analysis/screens/results-screen';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

const ID = '3f1c2a4e-8b7d-4e6f-9a1b-2c3d4e5f6a7b';

jest.mock('expo-router', () => ({
  router: { navigate: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => ({ analysisId: ID, imageUri: 'file:///photo.jpg' }),
}));
jest.mock('@/features/analysis/hooks/use-saved-analysis', () => ({ useSavedAnalysis: jest.fn() }));

const COMPLETED: AnalysisDetail = {
  id: ID,
  status: 'completed',
  created_at: '2026-12-08T10:00:00Z',
  completed_at: '2026-12-08T10:00:05Z',
  risk_level: 'high_risk',
  failure_code: null,
  model_version: 'resnet50-v4',
  rule_set_version: 'cf-rules-v1',
  preprocessing_version: 'preproc-v1',
  predictions: [{ label: 'mel', rank: 1, probability: 0.8 }],
};

async function renderWith(data: AnalysisDetail) {
  jest.mocked(useSavedAnalysis).mockReturnValue({
    analysis: { data, isPending: false, error: null, refetch: jest.fn() },
    image: { data: undefined, isError: false },
    isValidId: true,
  } as unknown as ReturnType<typeof useSavedAnalysis>);
  await render(
    <ThemePreferenceProvider>
      <ResultsScreen />
    </ThemePreferenceProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

it('invites questions about a completed result and opens the chat about this analysis', async () => {
  await renderWith(COMPLETED);

  expect(screen.getByText('PRIMARY FINDING')).toBeTruthy();
  expect(screen.getByText('Questions about this result?')).toBeTruthy();
  await fireEvent.press(screen.getByText('What is melanoma?'));
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/chat',
    params: { analysisId: ID, imageUri: 'file:///photo.jpg', question: 'What is melanoma?' },
  });

  await fireEvent.press(screen.getByLabelText('Ask SkinAI'));
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: '/chat',
    params: { analysisId: ID, imageUri: 'file:///photo.jpg' },
  });
  await fireEvent.press(screen.getByText('Analyze another photo'));
  expect(router.navigate).toHaveBeenCalledWith('/scan');
});

it('shows a failed analysis as a failure: no finding, no result questions, try another photo', async () => {
  await renderWith({
    ...COMPLETED,
    status: 'failed',
    risk_level: null,
    failure_code: 'quality_rejected',
    predictions: [],
  });

  expect(screen.getByText("This photo couldn't be analyzed")).toBeTruthy();
  expect(screen.queryByText('PRIMARY FINDING')).toBeNull();
  expect(screen.queryByText('Questions about this result?')).toBeNull();
  expect(screen.getByText('Try another photo')).toBeTruthy();

  // The bubble stays, but opens a general chat: a failure is nothing to discuss as a result.
  await fireEvent.press(screen.getByLabelText('Ask SkinAI'));
  expect(router.push).toHaveBeenCalledWith({ pathname: '/chat', params: {} });
});
