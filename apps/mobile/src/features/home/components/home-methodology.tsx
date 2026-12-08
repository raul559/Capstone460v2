import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';
import { Spacing } from '@/constants/theme';

const METHODOLOGY_SUMMARY =
  'Our model uses a 2-part system for evaluation. Learn about how our classifier works. We recommend both to give optimal information needed for our model to provide analysis.';

/** "What is SkinAI?" summary with links to the methodology and the assistant chat. */
export function HomeMethodology() {
  return (
    <View style={styles.section}>
      <SectionHeading title="What is SkinAI?" description={METHODOLOGY_SUMMARY} />

      <TextLink
        label="Learn about our 2-part methodology"
        onPress={() => router.push('/about')}
      />

      <TextLink
        label="Ask the SkinAI learning assistant"
        accessibilityHint="Opens the SkinAI chat"
        onPress={() => router.push('/chat')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.one,
  },
});
