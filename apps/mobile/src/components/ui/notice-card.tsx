import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/constants/icons';
import { FontSize, LineHeight, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const ICON_SIZE = 17;

type NoticeCardProps = {
  title: string;
  children: ReactNode;
  /** `danger` adds the red border and icon used by the Clinical Triage Notice. */
  tone?: 'info' | 'danger';
  icon?: IconName;
};

/** Icon, bold title, and short guidance text, e.g. "Learning, not diagnosis". */
export function NoticeCard({ title, children, tone = 'info', icon = 'info' }: NoticeCardProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const isDanger = tone === 'danger';

  return (
    <Card style={[styles.card, isDanger && styles.danger]}>
      <Icon name={icon} size={ICON_SIZE} color={isDanger ? colors.danger : colors.text} />

      <View style={styles.content}>
        <ThemedText themeColor="textSecondary" style={styles.title}>
          {title}
        </ThemedText>

        <ThemedText themeColor="textSecondary" style={styles.body}>
          {children}
        </ThemedText>
      </View>
    </Card>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    danger: {
      borderWidth: 1,
      borderColor: colors.danger,
    },
    content: {
      flex: 1,
      gap: Spacing.one,
    },
    title: {
      fontSize: FontSize.label,
      lineHeight: LineHeight.small,
      fontWeight: 'bold',
    },
    body: {
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
    },
  });
}
