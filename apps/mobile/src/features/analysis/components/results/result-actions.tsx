import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/text-link';
import { Spacing } from '@/constants/theme';
import { RESULT_COPY as COPY } from '@/features/analysis/constants';

type Props = {
  completed: boolean;
  /** The local photo, shown in the chat; absent when the result was opened without it. */
  imageUri?: string;
};

/** Next steps after a new analysis. The chat is offered only for a completed result. */
export function ResultActions({ completed, imageUri }: Props) {
  return (
    <View style={styles.container}>
      <ThemedText themeColor="textSecondary">{COPY.savedNote}</ThemedText>

      <PillButton
        label={completed ? COPY.analyzeAnother : COPY.tryAnother}
        icon="image"
        onPress={() => router.navigate('/scan')}
      />

      {completed ? (
        <TextLink
          label={COPY.chat}
          accessibilityHint="Opens the SkinAI learning assistant"
          onPress={() => router.push({ pathname: '/chat', params: { imageUri } })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
});
