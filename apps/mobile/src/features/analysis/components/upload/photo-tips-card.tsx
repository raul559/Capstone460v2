import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';

const TIP_ICON_SIZE = 16;

const PHOTO_TIPS: readonly { icon: IconName; text: string }[] = [
  { icon: 'sun', text: 'Use even, natural lighting.' },
  { icon: 'scanEye', text: 'Keep one area centered and in focus.' },
  { icon: 'userX', text: 'Avoid faces and identifying details.' },
];

export function PhotoTipsCard() {
  return (
    <Card variant="panel">
      <ThemedText style={styles.title}>Tips for a successful photo</ThemedText>

      {PHOTO_TIPS.map((tip) => (
        <View key={tip.text} style={styles.tipRow}>
          <Icon name={tip.icon} size={TIP_ICON_SIZE} />
          <ThemedText themeColor="textSecondary" style={styles.tipText}>
            {tip.text}
          </ThemedText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'bold',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  tipText: {
    flex: 1,
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
  },
});
