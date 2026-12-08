import { useRef, useState } from 'react';

import { sendAssistantMessage, type AssistantSubject } from '@/api/assistant';
import { assistantErrorMessage } from '@/features/assistant/utils/assistant-error-message';
import {
  createInitialMessages,
  toHistory,
  type ChatMessage,
  type Feedback,
} from '@/features/assistant/utils/chat-messages';
import { useRequireAccessToken } from '@/hooks/use-require-access-token';

type ChatOptions = {
  imageUri?: string;
  /** A suggested question that starts in the message box; the user sends it. */
  initialDraft?: string;
  /** The context's opening message; may arrive after the first render. */
  intro?: string;
  /** What the conversation is about; sent with every question. */
  subject?: AssistantSubject;
};

/**
 * The conversation with the SkinAI assistant. Each question goes to the API
 * with the recent settled messages; a reply that fails shows as a failed
 * message with a retry, never as an answer. Nothing is saved on the device.
 */
export function useChatMessages({ imageUri, initialDraft = '', intro, subject = {} }: ChatOptions = {}) {
  const requireToken = useRequireAccessToken();
  const [message, setMessage] = useState(initialDraft);
  const [messages, setMessages] = useState<ChatMessage[]>(() => createInitialMessages(imageUri, intro));
  const [openedWith, setOpenedWith] = useState(intro);
  const [hasSent, setHasSent] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  // Above the opening messages' ids (1 and 2); only needs to be unique in this chat.
  const nextId = useRef(100);

  // Adjusting state while rendering (not in an effect) when the intro arrives,
  // as React recommends for state derived from changing input.
  if (intro !== openedWith && !hasSent) {
    setOpenedWith(intro);
    setMessages(createInitialMessages(imageUri, intro));
  }

  /** Asks one question after the given conversation and fills in the reply. */
  const ask = async (question: string, before: ChatMessage[]) => {
    const pendingId = (nextId.current += 2);
    setHasSent(true);
    setIsReplying(true);
    setMessages([
      ...before,
      { id: pendingId - 1, sender: 'user', text: question },
      { id: pendingId, sender: 'assistant', text: 'Thinking…', status: 'pending' },
    ]);

    let reply: ChatMessage;
    try {
      const token = await requireToken();
      const answer = await sendAssistantMessage(token, question, toHistory(before), subject);
      reply = { id: pendingId, sender: 'assistant', text: answer.reply };
    } catch (error) {
      reply = {
        id: pendingId,
        sender: 'assistant',
        text: assistantErrorMessage(error),
        status: 'failed',
        retryText: question,
      };
    }
    setMessages((current) => current.map((m) => (m.id === pendingId ? reply : m)));
    setIsReplying(false);
  };

  const sendMessage = async (text: string) => {
    const question = text.trim();
    if (!question || isReplying) return;
    setMessage('');
    await ask(question, messages);
  };

  /** Sends a failed question again, replacing the failed attempt. */
  const retry = async (failed: ChatMessage) => {
    if (!failed.retryText || isReplying) return;
    // The failed reply and the question just before it.
    const before = messages.filter((m) => m.id !== failed.id && m.id !== failed.id - 1);
    await ask(failed.retryText, before);
  };

  const updateFeedback = (messageId: number, feedback: Feedback) => {
    setMessages((current) =>
      current.map((item) => (item.id === messageId ? { ...item, feedback } : item)),
    );
  };

  return { message, setMessage, messages, sendMessage, retry, isReplying, updateFeedback };
}
