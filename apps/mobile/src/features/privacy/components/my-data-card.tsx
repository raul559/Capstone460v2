import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { SectionHeading } from '@/components/ui/section-heading';
import { TextLink } from '@/components/ui/text-link';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';
import { DATA_PRIVACY_COPY as COPY } from '@/features/privacy/constants';
import { useMyData } from '@/features/privacy/hooks/use-privacy-data';
import { describeMyData } from '@/features/privacy/utils/describe-my-data';
import { useAuthSession } from '@/providers/auth-session';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' });
}

/** Signed in: facts and counts from GET /me/data. Signed out: how to see them. */
export function MyDataCard() {
  const { status } = useAuthSession();
  const myData = useMyData();

  if (status !== 'signed_in') {
    return (
      <Card>
        <SectionHeading title={COPY.yourDataTitle} description={COPY.signedOutYourData} />
      </Card>
    );
  }

  return (
    <Card>
      <SectionHeading title={COPY.yourDataTitle} />
      {myData.isPending ? <ThemedText themeColor="textSecondary">{COPY.loading}</ThemedText> : null}
      {myData.isError ? (
        <>
          <ThemedText themeColor="textSecondary">{COPY.myDataFailed}</ThemedText>
          <TextLink label={COPY.retry} onPress={() => myData.refetch()} />
        </>
      ) : null}
      {myData.data
        ? describeMyData(myData.data, formatDate).map((line) => (
            <View key={line.label} style={styles.line}>
              <ThemedText style={styles.label}>{line.label}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.value}>
                {line.value}
              </ThemedText>
            </View>
          ))
        : null}
      <TextLink label={COPY.personalDetailsLink} onPress={() => router.push('/personal-details')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  line: {
    gap: Spacing.half,
  },
  label: {
    fontSize: FontSize.label,
    lineHeight: LineHeight.small,
    fontWeight: 'bold',
  },
  value: {
    fontSize: FontSize.body,
    lineHeight: LineHeight.body,
    fontWeight: 'normal',
  },
});
