import { fetchPrivacyNotice, type MyData } from '@/api/privacy';
import { describeMyData } from '@/features/privacy/utils/describe-my-data';

// Captured from the running API's GET /api/v2/privacy. Regenerate it whenever the
// notice changes, so this contract test keeps both sides in step.
import noticeFixture from '../../fixtures/privacy-notice.json';

const fetchMock = jest.fn();

beforeAll(() => {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});
beforeEach(() => fetchMock.mockReset());

describe('privacy notice contract', () => {
  it('accepts the real API response and sends no token for the public notice', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => noticeFixture });

    const notice = await fetchPrivacyNotice();

    expect(notice.at_a_glance.length).toBeGreaterThan(0);
    expect(notice.sections.map((section) => section.id)).toContain('keep_delete');
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBeUndefined();
  });
});

describe('describeMyData', () => {
  const BASE: MyData = {
    account_created_at: '2026-12-03T18:30:42Z',
    role: 'patient',
    profile: { has_first_name: true, has_last_name: true },
    analyses: { total: 1, completed: 1, photos_stored: 1, questionnaires: 0 },
    held_by_sign_in_provider: ['Email address', 'Password (stored only as a secure hash)'],
    deleted_data_purged_within_days: 30,
  };
  const formatDate = () => 'Dec 3, 2026';

  it('describes the inventory in short, correctly pluralized lines', () => {
    const lines = Object.fromEntries(
      describeMyData(BASE, formatDate).map((line) => [line.label, line.value]),
    );

    expect(lines).toMatchObject({
      'Account created': 'Dec 3, 2026',
      Name: 'First and last name saved',
      Analyses: '1 analysis',
      'Photos stored': '1 photo',
      Questionnaires: '0 questionnaires',
      'After you delete something': 'Removed within 30 days',
    });
  });

  it('says when no name is saved', () => {
    const lines = describeMyData(
      { ...BASE, profile: { has_first_name: false, has_last_name: false } },
      formatDate,
    );

    expect(lines.find((line) => line.label === 'Name')?.value).toBe('No name saved');
  });
});
