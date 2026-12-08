import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { Opacity, Radius, Spacing, type ThemePalette } from '@/constants/theme';
import type { Feedback } from '@/features/assistant/utils/chat-messages';
import { useTheme } from '@/hooks/use-theme';

const FEEDBACK_ICON_SIZE = 14;
const FEEDBACK_BUTTON_SIZE = 28;

type ChatFeedbackButtonsProps = {
  selected?: Feedback;
  onSelect: (feedback: Feedback) => void;
};

const FEEDBACK_OPTIONS: readonly {
  value: Exclude<Feedback, null>;
  accessibilityLabel: string;
  icon: IconName;
}[] = [
  { value: 'up', accessibilityLabel: 'Helpful response', icon: 'thumbsUp' },
  { value: 'down', accessibilityLabel: 'Unhelpful response', icon: 'thumbsDown' },
];

export function ChatFeedbackButtons({ selected, onSelect }: ChatFeedbackButtonsProps) {
  const colors = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.row}>
      {FEEDBACK_OPTIONS.map((option) => {
        const isSelected = selected === option.value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.accessibilityLabel}
            accessibilityState={{ selected: isSelected }}
            hitSlop={6}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.button,
              isSelected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name={option.icon}
              size={FEEDBACK_ICON_SIZE}
              color={isSelected ? colors.onAccent : colors.textSecondary}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    button: {
      width: FEEDBACK_BUTTON_SIZE,
      height: FEEDBACK_BUTTON_SIZE,
      borderRadius: Radius.brand,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.backgroundElement,
    },
    selected: {
      backgroundColor: colors.accent,
    },
    pressed: {
      opacity: Opacity.pressed,
    },
  });
}
