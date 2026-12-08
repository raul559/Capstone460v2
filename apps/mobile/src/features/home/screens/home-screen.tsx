import { router } from 'expo-router';

import { BrandMark } from '@/components/ui/brand-mark';
import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { ProjectFooter } from '@/components/ui/project-footer';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { HomeActionCard } from '@/features/home/components/home-action-card';
import { HomeMethodology } from '@/features/home/components/home-methodology';

export default function HomeScreen() {
  return (
    <ScreenScrollView>
      <BrandMark />

      <PageTitle
        size="display"
        title="Skin Lesion Classifier"
        description="Capture or upload a clear photo of your skin spot for guided classification and risk assessment."
      />

      <HomeActionCard
        title="Part I: Image Analysis"
        description="Upload or capture a spot for visual AI classification. We recommend starting with an image, followed by our expert system questionnaire."
        buttonLabel="Start an image analysis"
        buttonIcon="image"
        onPress={() => router.navigate('/scan')}
      />

      <HomeActionCard
        outlined
        title="Part II: Questionnaire"
        description="Don't have an image? Try our questionnaire-only option. Evaluate warning signs, changes, and family risk factors."
        buttonLabel="Begin with a questionnaire"
        buttonIcon="squareQuestion"
        onPress={() => router.navigate('/questionnaire')}
      />

      <HomeMethodology />

      <LearningNoticeCard />

      <ProjectFooter />
    </ScreenScrollView>
  );
}
