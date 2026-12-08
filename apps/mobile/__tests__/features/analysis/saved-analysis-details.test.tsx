import { render, screen } from '@testing-library/react-native';

import type { AnalysisDetail } from '@/api/analyses';
import { SavedAnalysisDetails } from '@/features/analysis/components/history/saved-analysis-details';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

const BASE: AnalysisDetail = {
  id: '3f1c2a4e-8b7d-4e6f-9a1b-2c3d4e5f6a7b',
  status: 'completed',
  created_at: '2026-12-03T18:00:00Z',
  completed_at: '2026-12-03T18:00:05Z',
  risk_level: 'low_risk',
  failure_code: null,
  model_version: 'resnet50-v1',
  rule_set_version: 'cf-rules-v1',
  preprocessing_version: 'pre-v1',
  predictions: [{ label: 'nv', rank: 1, probability: 0.8 }],
};

async function renderDetails(analysis: AnalysisDetail) {
  await render(
    <ThemePreferenceProvider>
      <SavedAnalysisDetails analysis={analysis} image={undefined} imageFailed={false} />
    </ThemePreferenceProvider>,
  );
}

it('shows a completed result with the clinical notice and its versions', async () => {
  await renderDetails(BASE);

  expect(screen.getByText('PRIMARY FINDING')).toBeTruthy();
  expect(screen.getByText('Clinical Triage Notice')).toBeTruthy();
  expect(screen.getByText(/Model: resnet50-v1/)).toBeTruthy();
});

it('never shows a failed analysis as a result', async () => {
  await renderDetails({
    ...BASE,
    status: 'failed',
    risk_level: null,
    failure_code: 'image_quality',
    predictions: [],
  });

  expect(screen.getByText("This photo couldn't be analyzed")).toBeTruthy();
  expect(screen.queryByText('PRIMARY FINDING')).toBeNull();
  expect(screen.queryByText(/low risk/i)).toBeNull();
});
