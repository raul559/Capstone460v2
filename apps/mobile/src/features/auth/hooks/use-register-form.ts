import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { AUTH_ERROR_MESSAGES } from '@/features/auth/constants';
import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormOutput,
} from '@/features/auth/schemas';
import { authService } from '@/features/auth/services/auth-service';

/** Create-account form state and submission. Credentials are never stored or logged. */
export function useRegisterForm() {
  const form = useForm<RegisterFormInput, unknown, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
    mode: 'onTouched',
  });
  const [submitError, setSubmitError] = useState<string>();

  const submit = form.handleSubmit(async ({ confirmPassword: _confirmed, ...request }) => {
    setSubmitError(undefined);
    const result = await authService.register(request);

    if (!result.ok) {
      setSubmitError(AUTH_ERROR_MESSAGES[result.error]);
      return;
    }
    router.replace('/account');
  });

  return { form, submit, submitError };
}
