import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';

const MARKER_SIZE = 16;

type PointListProps = {
  points: readonly string[];
  marker?: IconName;
};

/** Short statements, one per line, each with a leading marker icon. */
export function PointList({ points, marker = 'check' }: PointListProps) {
  return (
    <View style={styles.list}>
      {points.map((point) => (
        <View key={point} style={styles.row}>
          <Icon name={marker} size={MARKER_SIZE} style={styles.marker} />
          <ThemedText themeColor="textSecondary" style={styles.text}>
            {point}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  marker: {
    marginTop: Spacing.half,
  },
  text: {
    flex: 1,
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'normal',
  },
});
