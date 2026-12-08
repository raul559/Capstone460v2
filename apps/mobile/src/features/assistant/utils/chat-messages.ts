export type Feedback = 'up' | 'down' | null;

export type ChatMessage = {
  id: number;
  text: string;
  sender: 'user' | 'assistant';
  imageUri?: string;
  feedback?: Feedback;
  /** pending: waiting for the reply. failed: the reply could not be fetched. */
  status?: 'pending' | 'failed';
  /** On a failed reply: the question to send again. */
  retryText?: string;
};

/** The conversation so far, as the API takes it: settled messages only. */
export function toHistory(messages: ChatMessage[]): { role: 'user' | 'assistant'; text: string }[] {
  return messages
    .filter((m) => m.status === undefined)
    .map((m) => ({ role: m.sender, text: m.text }));
}

/**
 * The opening messages. With an intro (the conversation's context), the
 * assistant opens with it instead of the generic greeting.
 */
export function createInitialMessages(imageUri?: string, intro?: string): ChatMessage[] {
  if (intro) {
    return [
      ...(imageUri
        ? [{ id: 1, sender: 'user' as const, text: 'I would like to ask about this result.', imageUri }]
        : []),
      { id: 2, sender: 'assistant', text: intro },
    ];
  }

  if (imageUri) {
    return [
      {
        id: 1,
        sender: 'user',
        text: 'I would like to learn more about this skin image.',
        imageUri,
      },
      {
        id: 2,
        sender: 'assistant',
        text: 'I can help explain general skin health information. A photograph alone cannot determine whether a spot is benign or cancerous. A qualified dermatologist can evaluate the area and any changes over time.',
      },
    ];
  }

  return [
    {
      id: 1,
      sender: 'assistant',
      text: 'Hello! Welcome to SkinAI. I can help you learn about skin health and understand our image analysis system.',
    },
  ];
}
