import { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, Opacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAB_WIDTH = 74;
const TAB_ICON_SIZE = 21;

type TabButtonProps = TabTriggerSlotProps & {
  icon: IconName;
};

export function TabButton({ children, isFocused, icon, ref, ...props }: TabButtonProps) {
  const colors = useTheme();
  const color = isFocused ? colors.tabIconActive : colors.tabIcon;

  return (
    <Pressable
      {...props}
      // expo-router still types this ref as View; RN 0.88's Pressable expects its element type.
      ref={ref as React.Ref<React.ComponentRef<typeof Pressable>>}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
    >
      <Icon name={icon} size={TAB_ICON_SIZE} color={color} />
      <ThemedText style={[styles.label, isFocused && styles.labelFocused, { color }]}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    width: TAB_WIDTH,
    alignItems: 'center',
    gap: 6,
  },
  pressed: {
    opacity: Opacity.pressed,
  },
  label: {
    fontSize: FontSize.caption,
    lineHeight: FontSize.caption * 1.2,
    fontWeight: 'normal',
  },
  labelFocused: {
    fontWeight: 'bold',
  },
});
