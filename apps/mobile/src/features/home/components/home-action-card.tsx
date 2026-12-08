import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { SectionHeading } from '@/components/ui/section-heading';
import type { IconName } from '@/constants/icons';

type HomeActionCardProps = {
  title: string;
  description: string;
  buttonLabel: string;
  buttonIcon: IconName;
  onPress: () => void;
  outlined?: boolean;
};

/** One step of the 2-part flow: a short explanation and the button that starts it. */
export function HomeActionCard({
  title,
  description,
  buttonLabel,
  buttonIcon,
  onPress,
  outlined = false,
}: HomeActionCardProps) {
  return (
    <Card outlined={outlined}>
      <SectionHeading title={title} description={description} />
      <PillButton label={buttonLabel} icon={buttonIcon} onPress={onPress} />
    </Card>
  );
}
