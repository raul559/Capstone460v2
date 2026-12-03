import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon-tile';
import { FontSize, Spacing } from '@/constants/theme';

type ChatSessionCardProps = {
  /** True when the chat was opened with an uploaded image attached. */
  hasImage: boolean;
};

/** The current chat session: what it is about and that it is in progress. */
export function ChatSessionCard({ hasImage }: ChatSessionCardProps) {
  return (
    <Card variant="panel" style={styles.card}>
      <IconTile icon="messageCircle" />

      <View style={styles.info}>
        <ThemedText style={styles.title}>
          {hasImage ? 'Skin image questions' : 'Skin health questions'}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          Current conversation
        </ThemedText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: FontSize.body,
    lineHeight: FontSize.body * 1.2,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: FontSize.footnote,
    lineHeight: FontSize.footnote * 1.2,
    fontWeight: 'normal',
  },
});
