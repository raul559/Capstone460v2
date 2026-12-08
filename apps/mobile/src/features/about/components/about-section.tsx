import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { SectionHeading } from '@/components/ui/section-heading';
import { Spacing } from '@/constants/theme';

type AboutSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

/** Section heading, optional lead-in sentence, and the section's content. */
export function AboutSection({ title, description, children }: AboutSectionProps) {
  return (
    <View style={styles.section}>
      <SectionHeading title={title} description={description} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
});
