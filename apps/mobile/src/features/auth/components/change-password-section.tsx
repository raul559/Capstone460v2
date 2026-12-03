import { FormTextField } from '@/components/ui/form-text-field';
import { NoticeCard } from '@/components/ui/notice-card';
import { PillButton } from '@/components/ui/pill-button';
import { SectionLabel } from '@/components/ui/section-label';
import { AUTH_NOTICE_TITLE, PASSWORD_SECURITY_COPY as COPY } from '@/features/auth/constants';
import { useChangePasswordForm } from '@/features/auth/hooks/use-change-password-form';

/** Current password, new password, confirmation, and the outcome of the last attempt. */
export function ChangePasswordSection() {
  const { form, submit, submitError, changed } = useChangePasswordForm();
  const { control } = form;

  return (
    <>
      <SectionLabel label={COPY.changeHeading.toUpperCase()} />
      <FormTextField
        control={control}
        name="currentPassword"
        label="Current password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
      />
      <FormTextField
        control={control}
        name="newPassword"
        label="New password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
      />
      <FormTextField
        control={control}
        name="confirmPassword"
        label="Confirm new password"
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={() => submit()}
      />

      {submitError ? <NoticeCard title={AUTH_NOTICE_TITLE}>{submitError}</NoticeCard> : null}
      {changed ? <NoticeCard title={COPY.successTitle}>{COPY.changed}</NoticeCard> : null}

      <PillButton
        label={COPY.changeSubmit}
        icon="arrowRight"
        loading={form.formState.isSubmitting}
        onPress={submit}
      />
    </>
  );
}
