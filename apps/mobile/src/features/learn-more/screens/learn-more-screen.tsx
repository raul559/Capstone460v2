
import { router, useLocalSearchParams } from 'expo-router';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getConditionContent } from '../data/condition-content';

export default function LearnMoreScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const condition = getConditionContent(code ?? '');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ThemedView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <ThemedText style={styles.backText}>
              ← Back to Results
            </ThemedText>
          </Pressable>

          {condition ? (
            <>
              <View style={styles.header}>
                <ThemedText style={styles.eyebrow}>
                  SKINAI CONDITION GUIDE
                </ThemedText>

                <ThemedText style={styles.title}>
                  {condition.title}
                </ThemedText>

                <ThemedText style={styles.subtitle}>
                  {condition.subtitle}
                </ThemedText>

                <View style={styles.codeBadge}>
                  <ThemedText style={styles.codeText}>
                    Classification: {condition.code.toUpperCase()}
                  </ThemedText>
                </View>
              </View>

              <Section title="Overview">
                <ThemedText style={styles.body}>
                  {condition.overview}
                </ThemedText>
              </Section>

              <Section title="Common Characteristics">
                <BulletList items={condition.characteristics} />
              </Section>

              <Section title="Types">
                <BulletList items={condition.types} />
              </Section>

              <Section title="Causes">
                <ThemedText style={styles.body}>
                  {condition.causes}
                </ThemedText>
              </Section>

              <Section title="Risk Factors">
                <BulletList items={condition.riskFactors} />
              </Section>

              <Section title="When to Seek Medical Care">
                <ThemedText style={styles.body}>
                  {condition.whenToSeekCare}
                </ThemedText>
              </Section>
            </>
          ) : (
            <View style={styles.header}>
              <ThemedText style={styles.title}>
                Condition Information Unavailable
              </ThemedText>
              <ThemedText style={styles.body}>
                We could not find information for this classification.
                Please return to your results and try again.
              </ThemedText>
            </View>
          )}

          <View style={styles.disclaimer}>
            <ThemedText style={styles.disclaimerTitle}>
              Important Medical Disclaimer
            </ThemedText>
            <ThemedText style={styles.disclaimerText}>
              This information is for educational purposes only. SkinAI
              provides an AI-generated classification, not a medical
              diagnosis. A qualified healthcare professional should
              evaluate skin concerns and determine appropriate care.
            </ThemedText>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <ThemedText style={styles.sectionTitle}>{title}</ThemedText>
      {children}
    </View>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.bulletList}>
      {items.map((item, index) => (
        <View key={`${index}-${item}`} style={styles.bulletRow}>
          <ThemedText style={styles.bullet}>•</ThemedText>
          <ThemedText style={styles.body}>{item}</ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 4,
    marginBottom: 20,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.6,
  },
  header: {
    marginBottom: 24,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
    opacity: 0.65,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    opacity: 0.75,
  },
  codeBadge: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#E5EAF2',
  },
  codeText: {
    color: '#26364D',
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 10,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
  },
  bulletList: {
    gap: 9,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bullet: {
    fontSize: 18,
    lineHeight: 23,
  },
  disclaimer: {
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#EEF2F7',
  },
  disclaimerTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 7,
    color: '#26364D',
  },
  disclaimerText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#3F4D60',
  },
});
