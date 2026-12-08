export const HISTORY_COPY = {
  eyebrow: 'HISTORY & IMAGES',
  title: 'Your saved analyses',
  description: 'Review past results and their photos, or delete them.',
  signedOutTitle: 'Sign in to see your history',
  signedOutBody: 'Saved analyses belong to your account, so they are only shown when you are signed in.',
  signIn: 'Sign in',
  emptyTitle: 'No saved analyses yet',
  emptyBody: 'When you analyze a photo while signed in, the result is saved here so you can come back to it.',
  loading: 'Loading…',
  loadMore: 'Show older analyses',
  retry: 'Try again',
  detailEyebrow: 'SAVED ANALYSIS',
  savedPhoto: 'Saved photo',
  photoUnavailable: "The photo couldn't be loaded right now.",
  failedTitle: "This photo couldn't be analyzed",
  failedBody: 'No result was produced, so there is nothing to interpret. You can try again with a clearer, well-lit photo.',
  processingTitle: 'Still being analyzed',
  processingBody: 'This analysis has not finished yet. Check back shortly.',
  versionsTitle: 'How this result was produced',
  delete: 'Delete analysis',
  deleting: 'Deleting…',
  deleteConfirmTitle: 'Delete this analysis?',
  deleteConfirmBody: 'It disappears from your history now, and its photo and results are removed within 30 days. This cannot be undone.',
  deleteFailed: "Couldn't delete it right now. Please try again.",
  notFound: 'This analysis is no longer available. It may have been deleted.',
} as const;

export const INTAKE_COPY = {
  hint: 'The four warning-sign questions are required. Everything else is optional; tap a selected answer again to clear it.',
  missingTitle: 'A few answers are still needed',
  missingBody: 'Answer these before analyzing, choosing "Not sure" if you don\'t know:',
  submit: 'Analyze photo',
  submitting: 'Analyzing photo…',
  failedTitle: "Couldn't analyze the photo",
  noPhotoTitle: 'No photo selected',
  noPhotoBody: 'Choose or take a photo first, then answer the questions.',
  choosePhoto: 'Choose a photo',
  signedOutTitle: 'Sign in to analyze a photo',
  signedOutBody: 'Each analysis is saved to your account so you can review or delete it later, so analyzing needs you to be signed in.',
  signIn: 'Sign in',
} as const;

/** Short names for the required symptom questions, shown when one is unanswered. */
export const REQUIRED_SYMPTOM_LABELS = {
  rapid_change: 'Recent change in size, shape, or color',
  bleeding: 'Bleeding or crusting',
  itching: 'Itching',
  pain: 'Pain or tenderness',
} as const;

export const RESULT_COPY = {
  eyebrow: 'YOUR RESULT',
  title: 'Your analysis',
  analyzeAnother: 'Analyze another photo',
  tryAnother: 'Try another photo',
  askTitle: 'Questions about this result?',
  askBody:
    "Ask SkinAI's learning assistant to explain it. The assistant explains your result; it never changes it or gives a diagnosis.",
  askHint: 'Opens the SkinAI chat with this question ready to send',
  savedNote: 'Saved to your history, where you can review or delete it.',
} as const;
