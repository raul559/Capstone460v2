import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';
import { contextCardText, type ChatContextState } from '@/features/assistant/utils/chat-context';

/** Pins what the conversation is about above the messages. */
export function ChatContextCard(state: ChatContextState) {
  const text = contextCardText(state);
  if (!text) return null;

  return (
    <Card variant="panel">
      <View style={styles.content}>
        <ThemedText style={styles.title}>{text.title}</ThemedText>
        {text.body ? (
          <ThemedText themeColor="textSecondary" style={styles.body}>
            {text.body}
          </ThemedText>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.half,
  },
  title: {
    fontSize: FontSize.body,
    lineHeight: FontSize.body * 1.2,
    fontWeight: 'bold',
  },
  body: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
  },
});
