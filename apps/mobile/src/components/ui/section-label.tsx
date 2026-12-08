import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize } from '@/constants/theme';

const LETTER_SPACING = 0.5;

type SectionLabelProps = {
  label: string;
};

/** Small caps label above a group of content, e.g. "DATA & SESSIONS" or "CONVERSATION". */
export function SectionLabel({ label }: SectionLabelProps) {
  return (
    <ThemedText themeColor="textSecondary" accessibilityRole="header" style={styles.label}>
      {label}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: FontSize.footnote,
    lineHeight: FontSize.footnote * 1.2,
    fontWeight: 'bold',
    letterSpacing: LETTER_SPACING,
    textTransform: 'uppercase',
  },
});
