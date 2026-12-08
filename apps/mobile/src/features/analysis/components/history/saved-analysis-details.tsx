import type { AnalysisDetail, ImageLink } from '@/api/analyses';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { NoticeCard } from '@/components/ui/notice-card';
import { SectionHeading } from '@/components/ui/section-heading';
import { HISTORY_COPY as COPY } from '@/features/analysis/constants';
import { AnalyzedImageCard } from '@/features/analysis/components/results/analyzed-image-card';
import { ClinicalNoticeCard } from '@/features/analysis/components/results/clinical-notice-card';
import { OtherPredictionsCard } from '@/features/analysis/components/results/other-predictions-card';
import { PrimaryFindingCard } from '@/features/analysis/components/results/primary-finding-card';
import {
  describeOutcome,
  describeVersions,
  toDisplayPredictions,
} from '@/features/analysis/utils/history-display';

type Props = {
  analysis: AnalysisDetail;
  image: ImageLink | undefined;
  imageFailed: boolean;
};

/** A saved analysis, shown by outcome: a full result only when it completed. */
export function SavedAnalysisDetails({ analysis, image, imageFailed }: Props) {
  const outcome = describeOutcome(analysis);

  if (outcome.kind === 'failed') {
    return <NoticeCard title={COPY.failedTitle}>{COPY.failedBody}</NoticeCard>;
  }
  if (outcome.kind === 'in_progress') {
    return <NoticeCard title={COPY.processingTitle}>{COPY.processingBody}</NoticeCard>;
  }

  const [primary, ...others] = toDisplayPredictions(analysis);
  return (
    <>
      {image ? <AnalyzedImageCard imageUri={image.url} caption={COPY.savedPhoto} /> : null}
      {imageFailed ? (
        <ThemedText themeColor="textSecondary">{COPY.photoUnavailable}</ThemedText>
      ) : null}
      {primary ? <PrimaryFindingCard prediction={primary} riskScore={outcome.riskLevel} /> : null}
      <ClinicalNoticeCard />
      {others.length > 0 ? <OtherPredictionsCard predictions={others} /> : null}
      <Card>
        <SectionHeading
          title={COPY.versionsTitle}
          description={describeVersions(analysis).join('\n')}
        />
      </Card>
    </>
  );
}
