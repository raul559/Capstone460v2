import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontSize, LineHeight, Opacity, Spacing } from '@/constants/theme';

const ICON_SIZE = 16;

type TextLinkProps = {
  label: string;
  onPress: () => void;
  accessibilityHint?: string;
};

/** Bold inline link followed by an arrow, e.g. "Learn about our 2-part methodology". */
export function TextLink({ label, onPress, accessibilityHint }: TextLinkProps) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <ThemedText style={styles.label}>{label}</ThemedText>
      <Icon name="arrowRight" size={ICON_SIZE} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.one,
  },
  pressed: {
    opacity: Opacity.pressed,
  },
  label: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'bold',
  },
});
