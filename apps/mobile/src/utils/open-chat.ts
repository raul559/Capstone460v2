import { router } from 'expo-router';

/**
 * What the chat can be opened with. analysisId lets the assistant (Milestone 7)
 * load the saved result from the server itself; nothing about the result's
 * risk is passed through the route, so the chat can never be handed a
 * different result than the one saved.
 */
export type ChatLaunchParams = {
  /** A local photo to show in the conversation. */
  imageUri?: string;
  /** The saved analysis the conversation is about. */
  analysisId?: string;
  /** A skin condition to talk about (a class code such as "mel"), e.g. from Learn More. */
  condition?: string;
  /** A suggested question, put in the message box for the user to send. */
  question?: string;
};

export function openChat(params: ChatLaunchParams = {}) {
  router.push({ pathname: '/chat', params });
}
