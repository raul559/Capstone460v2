import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { SectionLabel } from '@/components/ui/section-label';
import { Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AccountListCardProps = {
  children: ReactNode;
  /** Small caps label above the card, e.g. DATA & SESSIONS. */
  title?: string;
};

/** Grouped list of AccountRows on one card, separated by hairline dividers. */
export function AccountListCard({ children, title }: AccountListCardProps) {
  const styles = createStyles(useTheme());
  const rows = Children.toArray(children);

  return (
    <View style={styles.section}>
      {title && <SectionLabel label={title} />}

      <Card variant="panel" style={styles.card}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 && <View style={styles.divider} />}
            {row}
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    section: {
      gap: Spacing.two + Spacing.one,
    },
    card: {
      padding: 0,
      gap: 0,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
  });
}
