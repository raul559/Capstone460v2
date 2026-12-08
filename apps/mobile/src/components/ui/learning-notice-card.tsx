import { NoticeCard } from '@/components/ui/notice-card';

/** The shared "not a diagnosis" disclaimer, so every screen shows the same wording. */
export function LearningNoticeCard() {
  return (
    <NoticeCard title="Learning, not diagnosis">
      Not a medical diagnosis tool. Do not use results for diagnosis or treatment decisions.
    </NoticeCard>
  );
}
