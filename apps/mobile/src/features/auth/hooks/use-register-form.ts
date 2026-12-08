import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { MY_ACCOUNT_QUERY_KEY, type ProfileNames, saveMyProfile } from '@/api/me';
import { ROUTE_NOTICES } from '@/constants/route-notices';
import { AUTH_ERROR_MESSAGES } from '@/features/auth/constants';
import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormOutput,
} from '@/features/auth/schemas';
import { authService } from '@/features/auth/services/auth-service';
import { useAuthSession } from '@/providers/auth-session';

/** Create-account form state and submission. Credentials are never stored or logged. */
export function useRegisterForm() {
  const form = useForm<RegisterFormInput, unknown, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
    mode: 'onTouched',
  });
  const [submitError, setSubmitError] = useState<string>();
  const queryClient = useQueryClient();
  const { getAccessToken } = useAuthSession();

  /** Saves optional names to the API; returns false if they could not be saved. */
  async function saveNames(names: ProfileNames): Promise<boolean> {
    if (!names.firstName && !names.lastName) return true;
    try {
      const token = await getAccessToken();
      if (!token) return false;
      queryClient.setQueryData(MY_ACCOUNT_QUERY_KEY, await saveMyProfile(token, names));
      return true;
    } catch {
      return false;
    }
  }

  const submit = form.handleSubmit(async ({ confirmPassword: _confirmed, ...request }) => {
    setSubmitError(undefined);
    const result = await authService.register(request);

    if (!result.ok) {
      setSubmitError(AUTH_ERROR_MESSAGES[result.error]);
      return;
    }

    // The account exists even if the names fail to save, so continue and say so.
    const namesSaved = await saveNames({ firstName: request.firstName, lastName: request.lastName });
    router.replace(
      namesSaved ? '/account' : { pathname: '/account', params: { notice: ROUTE_NOTICES.nameNotSaved } },
    );
  });

  return { form, submit, submitError };
}
