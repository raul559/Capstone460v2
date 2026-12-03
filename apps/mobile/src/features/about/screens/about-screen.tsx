import { router } from 'expo-router';

import { BrandMark } from '@/components/ui/brand-mark';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ProjectFooter } from '@/components/ui/project-footer';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { AboutPartCard } from '@/features/about/components/about-part-card';
import { AboutSection } from '@/features/about/components/about-section';
import { ClassificationList } from '@/features/about/components/classification-list';
import {
  ABOUT_DISCLAIMER,
  ABOUT_INTRO,
  ABOUT_PARTS,
  SUPPORTED_CLASSIFICATIONS,
} from '@/features/about/constants';

export default function AboutScreen() {
  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title="ABOUT" trailing={<BrandMark />} />

      <PageTitle title="About SkinAI" description={ABOUT_INTRO} />

      <AboutSection title="Our 2-part methodology">
        {ABOUT_PARTS.map((part, index) => (
          <AboutPartCard
            key={part.title}
            title={part.title}
            description={part.description}
            outlined={index > 0}
          />
        ))}
      </AboutSection>

      <AboutSection
        title="Supported classifications"
        description="The image-analysis model currently recognizes seven categories:"
      >
        <ClassificationList classifications={SUPPORTED_CLASSIFICATIONS} />
      </AboutSection>

      <NoticeCard title="Important disclaimer">{ABOUT_DISCLAIMER}</NoticeCard>

      <PillButton
        label="Start an image analysis"
        icon="scanLine"
        onPress={() => router.navigate('/scan')}
      />

      <ProjectFooter />
    </ScreenScrollView>
  );
}
