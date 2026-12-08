import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize } from '@/constants/theme';

/** Centered project credit and educational-use caption shown at the end of a screen. */
export function ProjectFooter() {
  return (
    <View style={styles.footer}>
      <ThemedText themeColor="textSecondary" style={styles.title}>
        SkinAI Classifier · Capstone
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.caption}>
        Purdue University Fort Wayne
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.caption}>
        Educational purposes only · Not for medical diagnosis
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    gap: 5,
  },
  title: {
    fontSize: FontSize.footnote,
    lineHeight: FontSize.footnote * 1.2,
    fontWeight: 'normal',
  },
  caption: {
    fontSize: FontSize.caption,
    lineHeight: FontSize.caption * 1.2,
    fontWeight: 'normal',
    textAlign: 'center',
  },
});
