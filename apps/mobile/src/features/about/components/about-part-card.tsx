import { Card } from '@/components/ui/card';
import { SectionHeading } from '@/components/ui/section-heading';

type AboutPartCardProps = {
  title: string;
  description: string;
  outlined?: boolean;
};

/** Explains one part of the 2-part methodology, matching the Home part cards. */
export function AboutPartCard({ title, description, outlined = false }: AboutPartCardProps) {
  return (
    <Card outlined={outlined}>
      <SectionHeading title={title} description={description} />
    </Card>
  );
}
