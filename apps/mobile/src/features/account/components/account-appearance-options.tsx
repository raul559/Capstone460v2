import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { SectionLabel } from '@/components/ui/section-label';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';
import { THEME_CAPTIONS, THEME_OPTIONS } from '@/features/account/utils/theme-options';
import { useThemePreference } from '@/providers/theme-preference';

/** Theme setting row: label and current choice on the left, compact control on the right. */
export function AccountAppearanceOptions() {
  const { preference, setPreference } = useThemePreference();

  return (
    <View style={styles.section}>
      <SectionLabel label="APPEARANCE" />

      <Card variant="panel" style={styles.row}>
        <View style={styles.text}>
          <ThemedText style={styles.title}>Theme</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.caption}>
            {THEME_CAPTIONS[preference]}
          </ThemedText>
        </View>

        <SegmentedControl
          options={THEME_OPTIONS}
          value={preference}
          onChange={setPreference}
          accessibilityLabel="Theme"
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two + Spacing.one,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: FontSize.button,
    lineHeight: LineHeight.body,
    fontWeight: '500',
  },
  caption: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
  },
});
