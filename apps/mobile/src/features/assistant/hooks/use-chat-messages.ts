import { useState } from 'react';

import {
  ASSISTANT_REPLY,
  createInitialMessages,
  type ChatMessage,
  type Feedback,
} from '@/features/assistant/utils/chat-messages';

/**
 * initialDraft (a suggested question) starts in the message box; the user
 * sends it. intro is the context's opening message: it may arrive after the
 * first render (the analysis loads from the server), and it replaces the
 * opening only while the user has not sent anything yet.
 */
export function useChatMessages(imageUri?: string, initialDraft = '', intro?: string) {
  const [message, setMessage] = useState(initialDraft);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    createInitialMessages(imageUri, intro)
  );
  const [openedWith, setOpenedWith] = useState(intro);
  const [hasSent, setHasSent] = useState(false);

  // Adjusting state while rendering (not in an effect) when the intro arrives,
  // as React recommends for state derived from changing input.
  if (intro !== openedWith && !hasSent) {
    setOpenedWith(intro);
    setMessages(createInitialMessages(imageUri, intro));
  }

  const sendMessage = (text: string) => {
    const trimmedMessage = text.trim();

    if (!trimmedMessage) return;
    setHasSent(true);

    const messageId = Date.now();

    setMessages((current) => [
      ...current,
      {
        id: messageId,
        sender: 'user',
        text: trimmedMessage,
      },
      {
        id: messageId + 1,
        sender: 'assistant',
        text: ASSISTANT_REPLY,
      },
    ]);

    setMessage('');
  };

  const updateFeedback = (messageId: number, feedback: Feedback) => {
    setMessages((current) =>
      current.map((item) =>
        item.id === messageId ? { ...item, feedback } : item
      )
    );
  };

  return { message, setMessage, messages, sendMessage, updateFeedback };
}
