import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui/pill-button';
import { TextLink } from '@/components/ui/text-link';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';

type Props = {
  imageUri: string;
};

/** Next steps after a result: the questionnaire call to action and the chat link. */
export function ResultActions({ imageUri }: Props) {
  return (
    <View style={styles.container}>
      <ThemedText themeColor="textSecondary" style={styles.prompt}>
        Boost confidence: Complete the 1-minute symptom check to corroborate this photo scan
      </ThemedText>

      <PillButton
        label="Begin your questionnaire"
        icon="squareQuestion"
        accessibilityHint="Opens the symptom questionnaire"
        onPress={() => router.navigate('/questionnaire')}
      />

      <TextLink
        label="Chat with SkinAI"
        accessibilityHint="Opens the SkinAI learning assistant"
        onPress={() =>
          router.push({ pathname: '/chat', params: { imageUri } })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
  prompt: {
    fontSize: FontSize.label,
    lineHeight: LineHeight.small,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
