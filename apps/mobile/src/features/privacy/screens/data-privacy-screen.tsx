import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { SectionHeading } from '@/components/ui/section-heading';
import { SectionLabel } from '@/components/ui/section-label';
import { TextLink } from '@/components/ui/text-link';
import { MyDataCard } from '@/features/privacy/components/my-data-card';
import { PointList } from '@/features/privacy/components/point-list';
import { DATA_PRIVACY_COPY as COPY, noticeVersionLine } from '@/features/privacy/constants';
import { usePrivacyNotice } from '@/features/privacy/hooks/use-privacy-data';

/** Layered notice: at a glance first, then short sections, then the user's own data. */
export default function DataPrivacyScreen() {
  const notice = usePrivacyNotice();

  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title={COPY.eyebrow} />
      <PageTitle title={COPY.title} description={COPY.description} />

      {notice.isPending ? <ThemedText themeColor="textSecondary">{COPY.loading}</ThemedText> : null}
      {notice.isError ? (
        <>
          <NoticeCard title={COPY.loadFailedTitle}>{COPY.noticeFailed}</NoticeCard>
          <TextLink label={COPY.retry} onPress={() => notice.refetch()} />
        </>
      ) : null}

      {notice.data ? (
        <>
          <SectionLabel label={COPY.atAGlance} />
          <Card>
            <PointList points={notice.data.at_a_glance} />
          </Card>

          <SectionLabel label={COPY.details} />
          {notice.data.sections.map((section) => (
            <Card key={section.id}>
              <SectionHeading title={section.title} description={section.summary} />
              <PointList points={section.points} marker="chevronRight" />
            </Card>
          ))}
        </>
      ) : null}

      <SectionLabel label={COPY.yourData} />
      <MyDataCard />

      {notice.data ? (
        <ThemedText themeColor="textSecondary">
          {noticeVersionLine(notice.data.applies_to, notice.data.updated_on)}
        </ThemedText>
      ) : null}
      <LearningNoticeCard />
    </ScreenScrollView>
  );
}
