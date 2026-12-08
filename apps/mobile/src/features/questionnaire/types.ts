export type AnswerOption = {
  /** Stable value kept in local state; later mapped to expert-system evidence. */
  value: string;
  label: string;
};

export type QuestionnaireQuestion = {
  id: string;
  prompt: string;
  options: readonly AnswerOption[];
};

export type QuestionnaireStep = {
  title: string;
  description: string;
  questions: readonly QuestionnaireQuestion[];
};

/**
 * Answers keyed by question id. A question with no key is unanswered; nothing
 * is filled in on the user's behalf.
 */
export type QuestionnaireAnswers = Readonly<Record<string, string>>;
