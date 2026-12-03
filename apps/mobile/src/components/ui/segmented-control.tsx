import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { Radius, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TRACK_PADDING = Spacing.half;
const SEGMENT_WIDTH = 40;
const SEGMENT_HEIGHT = 32;
const SEGMENT_ICON_SIZE = 18;
const SLIDE_DURATION_MS = 200;

export type SegmentedOption<T extends string> = {
  value: T;
  /** Read by screen readers; the segment itself shows only the icon. */
  label: string;
  icon: IconName;
};

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Names the whole group for screen readers, e.g. "Theme". */
  accessibilityLabel: string;
};

/**
 * Compact icon-only single choice, sized to its content so it can sit at the
 * trailing edge of a settings row. A highlight slides to the selected segment.
 * Behaves as a radio group for assistive technology.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const reduceMotion = useReducedMotion();
  const offset = useSharedValue(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  useEffect(() => {
    const target = selectedIndex * SEGMENT_WIDTH;
    offset.set(reduceMotion ? target : withTiming(target, { duration: SLIDE_DURATION_MS }));
  }, [selectedIndex, reduceMotion, offset]);

  const highlightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  return (
    <View
      style={styles.track}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[styles.highlight, highlightStyle]} />

      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            style={styles.segment}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.label}
            hitSlop={Spacing.one}
            onPress={() => onChange(option.value)}
          >
            <Icon
              name={option.icon}
              size={SEGMENT_ICON_SIZE}
              color={selected ? colors.onAccent : colors.textSecondary}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    track: {
      flexDirection: 'row',
      alignSelf: 'center',
      padding: TRACK_PADDING,
      borderRadius: Radius.pill,
      backgroundColor: colors.backgroundSelected,
    },
    highlight: {
      position: 'absolute',
      top: TRACK_PADDING,
      left: TRACK_PADDING,
      width: SEGMENT_WIDTH,
      height: SEGMENT_HEIGHT,
      borderRadius: Radius.pill,
      backgroundColor: colors.accent,
    },
    segment: {
      width: SEGMENT_WIDTH,
      height: SEGMENT_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
