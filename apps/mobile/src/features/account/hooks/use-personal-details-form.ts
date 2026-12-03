import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { MY_ACCOUNT_QUERY_KEY, type ProfileNames, saveMyProfile } from '@/api/me';
import { ApiError } from '@/api/v2-client';
import { useMyAccount } from '@/features/account/hooks/use-my-account';
import {
  type PersonalDetailsInput,
  type PersonalDetailsOutput,
  personalDetailsSchema,
} from '@/features/account/personal-details';
import { useAuthSession } from '@/providers/auth-session';

/** Edit form for the signed-in user's names, pre-filled from GET /me and saved with PUT. */
export function usePersonalDetailsForm() {
  const account = useMyAccount();
  const queryClient = useQueryClient();
  const { getAccessToken } = useAuthSession();

  const form = useForm<PersonalDetailsInput, unknown, PersonalDetailsOutput>({
    resolver: zodResolver(personalDetailsSchema),
    defaultValues: { firstName: '', lastName: '' },
    mode: 'onTouched',
  });

  // Fill the form once the account arrives; the user's edits are never overwritten later.
  const { reset, formState } = form;
  useEffect(() => {
    if (account.data && !formState.isDirty) {
      reset({
        firstName: account.data.first_name ?? '',
        lastName: account.data.last_name ?? '',
      });
    }
  }, [account.data, formState.isDirty, reset]);

  const save = useMutation({
    mutationFn: async (names: ProfileNames) => {
      const token = await getAccessToken();
      if (!token) throw new ApiError('unauthorized');
      return saveMyProfile(token, names);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(MY_ACCOUNT_QUERY_KEY, updated);
      router.back();
    },
  });

  // The failure is kept in save.error and shown on screen; catching here only
  // stops it from also surfacing as an unhandled promise rejection.
  const submit = form.handleSubmit((values) =>
    save.mutateAsync(values).catch(() => undefined),
  );

  return { account, form, submit, save };
}
