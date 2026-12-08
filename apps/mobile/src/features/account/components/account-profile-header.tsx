import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconTile } from '@/components/ui/icon-tile';
import { FontSize, LineHeight, Spacing } from '@/constants/theme';

const AVATAR_SIZE = 60;

/**
 * Profile summary. No account service exists yet, so it shows a generic
 * avatar and says the profile is not connected instead of showing user data.
 */
export function AccountProfileHeader() {
  return (
    <View style={styles.header}>
      <IconTile icon="circleUserRound" size={AVATAR_SIZE} shape="round" />

      <View style={styles.info}>
        <ThemedText style={styles.name}>Your profile</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.detail}>
          Account information not connected
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.accountType}>
          PATIENT USER ACCOUNT
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  info: {
    flex: 1,
    gap: Spacing.one,
  },
  name: {
    fontSize: FontSize.heading,
    lineHeight: FontSize.heading * 1.2,
    fontWeight: 'bold',
  },
  detail: {
    fontSize: FontSize.small,
    lineHeight: LineHeight.small,
    fontWeight: 'normal',
  },
  accountType: {
    fontSize: FontSize.caption,
    lineHeight: FontSize.caption * 1.2,
    fontWeight: 'normal',
  },
});
