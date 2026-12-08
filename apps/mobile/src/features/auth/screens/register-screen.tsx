import { router } from 'expo-router';

import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { TextLink } from '@/components/ui/text-link';
import { FormTextField } from '@/components/ui/form-text-field';
import { AUTH_NOTICE_TITLE, REGISTER_COPY } from '@/features/auth/constants';
import { useRegisterForm } from '@/features/auth/hooks/use-register-form';

export default function RegisterScreen() {
  const { form, submit, submitError } = useRegisterForm();
  const { control } = form;

  return (
    <ScreenScrollView withBottomInset showAskButton={false}>
      <ScreenHeader title={REGISTER_COPY.eyebrow} />
      <PageTitle title={REGISTER_COPY.title} description={REGISTER_COPY.description} />

      <FormTextField
        control={control}
        name="firstName"
        label="First name (optional)"
        autoComplete="given-name"
        textContentType="givenName"
      />
      <FormTextField
        control={control}
        name="lastName"
        label="Last name (optional)"
        autoComplete="family-name"
        textContentType="familyName"
      />
      <FormTextField
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
      />
      <FormTextField
        control={control}
        name="password"
        label="Password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <FormTextField
        control={control}
        name="confirmPassword"
        label="Confirm password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={() => submit()}
      />

      {submitError ? <NoticeCard title={AUTH_NOTICE_TITLE}>{submitError}</NoticeCard> : null}

      <PillButton
        label={REGISTER_COPY.submit}
        icon="arrowRight"
        loading={form.formState.isSubmitting}
        onPress={submit}
      />
      <TextLink label={REGISTER_COPY.switchPrompt} onPress={() => router.replace('/login')} />
      <LearningNoticeCard />
    </ScreenScrollView>
  );
}
