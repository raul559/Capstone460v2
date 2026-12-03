import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { FormTextField } from '@/components/ui/form-text-field';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { TextLink } from '@/components/ui/text-link';
import { usePersonalDetailsForm } from '@/features/account/hooks/use-personal-details-form';
import { PERSONAL_DETAILS_COPY as COPY, profileErrorMessage } from '@/features/account/personal-details';
import { useAuthSession } from '@/providers/auth-session';

export default function PersonalDetailsScreen() {
  const { status, email } = useAuthSession();
  const { account, form, submit, save } = usePersonalDetailsForm();

  return (
    <ScreenScrollView withBottomInset>
      <ScreenHeader title={COPY.eyebrow} />
      <PageTitle title={COPY.title} description={COPY.description} />

      {status === 'signed_out' ? (
        <>
          <NoticeCard title={COPY.signedOutTitle}>{COPY.signedOutBody}</NoticeCard>
          <PillButton label="Sign in" icon="arrowRight" onPress={() => router.replace('/login')} />
        </>
      ) : null}

      {status === 'signed_in' && account.isPending ? (
        <ThemedText themeColor="textSecondary">{COPY.loading}</ThemedText>
      ) : null}

      {account.isError ? (
        <>
          <NoticeCard title={COPY.loadFailedTitle}>{profileErrorMessage(account.error)}</NoticeCard>
          <TextLink label={COPY.retry} onPress={() => account.refetch()} />
        </>
      ) : null}

      {account.isSuccess ? (
        <>
          <FormTextField
            control={form.control}
            name="firstName"
            label="First name (optional)"
            autoComplete="given-name"
            textContentType="givenName"
          />
          <FormTextField
            control={form.control}
            name="lastName"
            label="Last name (optional)"
            autoComplete="family-name"
            textContentType="familyName"
            returnKeyType="done"
            onSubmitEditing={() => submit()}
          />
          {email ? <ThemedText themeColor="textSecondary">{`${email}. ${COPY.emailNote}`}</ThemedText> : null}

          {save.isError ? (
            <NoticeCard title={COPY.saveFailedTitle}>{profileErrorMessage(save.error)}</NoticeCard>
          ) : null}

          <PillButton label={COPY.save} icon="arrowRight" loading={save.isPending} onPress={submit} />
        </>
      ) : null}
    </ScreenScrollView>
  );
}
