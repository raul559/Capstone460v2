import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { ImageSelectionCard } from '@/features/analysis/components/upload/image-selection-card';
import { PhotoTipsCard } from '@/features/analysis/components/upload/photo-tips-card';
import { UploadFooter } from '@/features/analysis/components/upload/upload-footer';
import { useImageUpload } from '@/features/analysis/hooks/use-image-upload';

export default function UploadScreen() {
  const { imageUri, isAnalyzing, chooseImage, openCamera, analyzePhoto } = useImageUpload();
  const hasImage = Boolean(imageUri);

  return (
    <ScreenScrollView>
      <ScreenHeader title="IMAGE ANALYSIS" />

      <PageTitle
        title="Start with an image"
        description="Upload your image to explore how SkinAI works."
      />

      <ImageSelectionCard
        imageUri={imageUri}
        isAnalyzing={isAnalyzing}
        onChooseImage={chooseImage}
        onOpenCamera={openCamera}
      />

      <PhotoTipsCard />

      <NoticeCard title="Before you upload">
        Images are sent for AI processing. Only upload images you have permission to use.
      </NoticeCard>

      <LearningNoticeCard />

      <PillButton
        label={isAnalyzing ? 'Analyzing image...' : 'Analyze image'}
        accessibilityLabel="Analyze selected image"
        icon="arrowRight"
        disabled={!hasImage}
        loading={isAnalyzing}
        onPress={analyzePhoto}
      />

      <UploadFooter hasImage={hasImage} />
    </ScreenScrollView>
  );
}
