import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { FontSize, LineHeight, Opacity, Spacing } from '@/constants/theme';

const ROW_MIN_HEIGHT = 52;
const CHECK_SIZE = 18;

type ReminderOptionProps = {
  label: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
};

/** One choice in the reminder list; the selected row shows a check and is announced as checked. */
export function ReminderOption({ label, selected, disabled, onPress }: ReminderOptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, (pressed || disabled) && styles.dimmed]}
    >
      <ThemedText style={[styles.label, selected && styles.selected]}>{label}</ThemedText>
      {selected ? <Icon name="check" size={CHECK_SIZE} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
  },
  dimmed: {
    opacity: Opacity.pressed,
  },
  label: {
    fontSize: FontSize.button,
    lineHeight: LineHeight.body,
    fontWeight: '500',
  },
  selected: {
    fontWeight: 'bold',
  },
});
