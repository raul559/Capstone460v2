import { router } from 'expo-router';

import { LearningNoticeCard } from '@/components/ui/learning-notice-card';
import { NoticeCard } from '@/components/ui/notice-card';
import { PageTitle } from '@/components/ui/page-title';
import { PillButton } from '@/components/ui/pill-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ScreenScrollView } from '@/components/ui/screen-scroll-view';
import { TextLink } from '@/components/ui/text-link';
import { FormTextField } from '@/components/ui/form-text-field';
import { AUTH_NOTICE_TITLE, SIGN_IN_COPY } from '@/features/auth/constants';
import { useSignInForm } from '@/features/auth/hooks/use-sign-in-form';

export default function SignInScreen() {
  const { form, submit, submitError } = useSignInForm();

  return (
    <ScreenScrollView withBottomInset showAskButton={false}>
      <ScreenHeader title={SIGN_IN_COPY.eyebrow} />
      <PageTitle title={SIGN_IN_COPY.title} description={SIGN_IN_COPY.description} />

      <FormTextField
        control={form.control}
        name="email"
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <FormTextField
        control={form.control}
        name="password"
        label="Password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={() => submit()}
      />

      {submitError ? <NoticeCard title={AUTH_NOTICE_TITLE}>{submitError}</NoticeCard> : null}

      <PillButton
        label={SIGN_IN_COPY.submit}
        icon="arrowRight"
        loading={form.formState.isSubmitting}
        onPress={submit}
      />
      <TextLink label={SIGN_IN_COPY.switchPrompt} onPress={() => router.replace('/register')} />
      <LearningNoticeCard />
    </ScreenScrollView>
  );
}
