import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';

export default function QuestionnaireScreen() {
  return (
    <ScreenScrollView>
      <ScreenHeader title="QUESTIONNAIRE" />
      <PageTitle
        title="Questionnaire"
        description="The guided questionnaire is not available yet."
      />
      <LearningNoticeCard />
    </ScreenScrollView>
  );
}
