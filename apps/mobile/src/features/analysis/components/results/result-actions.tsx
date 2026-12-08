import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui/pill-button';
import { Spacing } from '@/constants/theme';
import { RESULT_COPY as COPY } from '@/features/analysis/constants';

type Props = {
  completed: boolean;
};

/** Next steps after a new analysis: save note and another photo. */
export function ResultActions({ completed }: Props) {
  return (
    <View style={styles.container}>
      <ThemedText themeColor="textSecondary">{COPY.savedNote}</ThemedText>

      <PillButton
        label={completed ? COPY.analyzeAnother : COPY.tryAnother}
        icon="image"
        onPress={() => router.navigate('/scan')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
});
