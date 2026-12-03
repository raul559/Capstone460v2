import type { MyData } from '@/api/privacy';

export type MyDataLine = { label: string; value: string };

function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function namesSaved({ has_first_name, has_last_name }: MyData['profile']): string {
  if (has_first_name && has_last_name) return 'First and last name saved';
  if (has_first_name) return 'First name saved';
  if (has_last_name) return 'Last name saved';
  return 'No name saved';
}

/** Turns the /me/data inventory into short, readable lines. Pure, so it is unit-tested. */
export function describeMyData(data: MyData, formatDate: (iso: string) => string): MyDataLine[] {
  const { analyses } = data;
  return [
    { label: 'Account created', value: formatDate(data.account_created_at) },
    { label: 'Name', value: namesSaved(data.profile) },
    { label: 'Analyses', value: plural(analyses.total, 'analysis', 'analyses') },
    { label: 'Photos stored', value: plural(analyses.photos_stored, 'photo') },
    { label: 'Questionnaires', value: plural(analyses.questionnaires, 'questionnaire') },
    {
      label: 'Held by your sign-in provider',
      value: data.held_by_sign_in_provider.join(', '),
    },
    {
      label: 'After you delete something',
      value: `Removed within ${plural(data.deleted_data_purged_within_days, 'day')}`,
    },
  ];
}
