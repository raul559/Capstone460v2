import { AccountListCard } from '@/features/account/components/account-list-card';
import { AccountRow } from '@/features/account/components/account-row';
import { RadioIndicator } from '@/features/account/components/radio-indicator';
import { THEME_OPTIONS } from '@/features/account/utils/theme-options';
import { useThemePreference } from '@/providers/theme-preference';

/** Light, dark, or system theme choice, stored by the theme preference provider. */
export function AccountAppearanceOptions() {
  const { preference, setPreference } = useThemePreference();

  return (
    <AccountListCard title="APPEARANCE">
      {THEME_OPTIONS.map((option) => {
        const selected = preference === option.value;

        return (
          <AccountRow
            key={option.value}
            title={option.label}
            icon={option.icon}
            accessibilityRole="radio"
            selected={selected}
            trailing={<RadioIndicator selected={selected} />}
            onPress={() => setPreference(option.value)}
          />
        );
      })}
    </AccountListCard>
  );
}
