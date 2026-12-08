export const DATA_PRIVACY_COPY = {
  eyebrow: 'DATA USE & PRIVACY',
  title: 'Your data, in plain words',
  description: 'What SkinAI collects, why, where it is kept, and the choices you have.',
  atAGlance: 'AT A GLANCE',
  details: 'THE DETAILS',
  yourData: 'YOUR DATA',
  yourDataTitle: 'What SkinAI holds about you',
  signedOutYourData: 'Sign in to see what SkinAI holds about your account.',
  loading: 'Loading…',
  loadFailedTitle: "Couldn't load this page",
  noticeFailed: 'Check your connection and try again.',
  myDataFailed: "Couldn't load your data summary right now.",
  retry: 'Try again',
  personalDetailsLink: 'Change your name in Personal details',
} as const;

/** Shown with the notice so readers know which version they agreed to read. */
export function noticeVersionLine(appliesTo: string, updatedOn: string): string {
  return `Applies to ${appliesTo}. Last updated ${updatedOn}.`;
}
