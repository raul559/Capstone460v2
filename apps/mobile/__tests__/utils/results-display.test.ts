import { getImageFileName } from '@/features/analysis/utils/image-file-name';
import { getRiskTone } from '@/features/analysis/utils/risk-tone';

describe('getRiskTone', () => {
  it('uses the routine tone only for an explicit low-risk result', () => {
    expect(getRiskTone('low_risk')).toBe('routine');
  });

  it.each(['high_risk', 'moderate_risk', 'clinician_review', 'uncertain', '', 'LOW_RISK'])(
    'treats %p as needing attention',
    (riskScore) => {
      expect(getRiskTone(riskScore)).toBe('attention');
    },
  );
});

describe('getImageFileName', () => {
  it.each([
    ['file:///photos/lesion.jpg', 'lesion.jpg'],
    ['file:///photos/my%20mole.png?width=200', 'my mole.png'],
    ['https://example.test/a/b/scan.jpeg#top', 'scan.jpeg'],
  ])('reads the file name from %s', (uri, expected) => {
    expect(getImageFileName(uri)).toBe(expected);
  });

  it.each([
    'data:image/png;base64,AAAA',
    'blob:http://localhost:8081/1234',
    'content://media/external/images/media/42',
    '',
  ])('returns null when %p has no file name', (uri) => {
    expect(getImageFileName(uri)).toBeNull();
  });
});
