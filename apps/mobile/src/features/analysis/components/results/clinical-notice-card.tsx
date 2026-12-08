import { NoticeCard } from '@/components/ui/notice-card';

/** Escalation guidance shown with every result, whatever the risk level. */
export function ClinicalNoticeCard() {
  return (
    <NoticeCard title="Clinical Triage Notice" tone="danger">
      Confidence score is not a clinical recommendation. This tool cannot rule out
      malignancy or replace a biopsy. If a spot is new, changing, bleeding, or
      concerning, contact a qualified healthcare professional.
    </NoticeCard>
  );
}
