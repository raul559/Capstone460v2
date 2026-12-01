import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

type BulletListProps = {
  items: string[];
};

export function BulletList({ items }: BulletListProps) {
  return (
    <View style={styles.bulletList}>
      {items.map((item, index) => (
        <View key={`${index}-${item}`} style={styles.bulletRow}>
          <ThemedText style={styles.bullet}>•</ThemedText>
          <ThemedText style={styles.body}>{item}</ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bulletList: {
    gap: 9,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bullet: {
    fontSize: 18,
    lineHeight: 23,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
  },
});
