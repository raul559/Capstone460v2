import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { AUTH_ERROR_MESSAGES } from '@/features/auth/constants';
import {
  signInSchema,
  type SignInFormInput,
  type SignInFormOutput,
} from '@/features/auth/schemas';
import { authService } from '@/features/auth/services/auth-service';

/** Sign-in form state and submission. Credentials are never stored or logged. */
export function useSignInForm() {
  const form = useForm<SignInFormInput, unknown, SignInFormOutput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });
  const [submitError, setSubmitError] = useState<string>();

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    const result = await authService.signIn(values);

    if (!result.ok) {
      setSubmitError(AUTH_ERROR_MESSAGES[result.error]);
      return;
    }
    router.replace('/account');
  });

  return { form, submit, submitError };
}
