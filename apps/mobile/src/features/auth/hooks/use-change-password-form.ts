import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { AUTH_ERROR_MESSAGES } from '@/features/auth/constants';
import { type ChangePasswordFormValues, changePasswordSchema } from '@/features/auth/schemas';
import { authService } from '@/features/auth/services/auth-service';

const EMPTY_FORM: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

/** Change-password form. Passwords are cleared after every attempt and never stored or logged. */
export function useChangePasswordForm() {
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY_FORM,
    mode: 'onTouched',
  });
  const [submitError, setSubmitError] = useState<string>();
  const [changed, setChanged] = useState(false);

  const submit = form.handleSubmit(async ({ currentPassword, newPassword }) => {
    setSubmitError(undefined);
    setChanged(false);
    const result = await authService.changePassword({ currentPassword, newPassword });

    form.reset(EMPTY_FORM);
    if (!result.ok) {
      setSubmitError(AUTH_ERROR_MESSAGES[result.error]);
      return;
    }
    setChanged(true);
  });

  return { form, submit, submitError, changed };
}
