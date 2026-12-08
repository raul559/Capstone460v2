import { act, renderHook } from '@testing-library/react-native';

import { useChatMessages } from '@/features/assistant/hooks/use-chat-messages';

it('starts with the suggested question in the message box, unsent', async () => {
  const { result } = await renderHook(() => useChatMessages(undefined, 'What is melanoma?'));

  expect(result.current.message).toBe('What is melanoma?');
  expect(result.current.messages.some((m) => m.text === 'What is melanoma?')).toBe(false);
});

it('opens with the context intro once it loads, replacing the generic greeting', async () => {
  const { result, rerender } = await renderHook(
    ({ intro }: { intro?: string }) => useChatMessages(undefined, '', intro),
    { initialProps: { intro: undefined as string | undefined } },
  );
  expect(result.current.messages[0].text).toMatch(/^Hello!/);

  await rerender({ intro: 'This conversation is about your analysis.' });

  expect(result.current.messages.map((m) => m.text)).toEqual(['This conversation is about your analysis.']);
});

it('does not rewrite the conversation once the user has sent a message', async () => {
  const { result, rerender } = await renderHook(
    ({ intro }: { intro?: string }) => useChatMessages(undefined, '', intro),
    { initialProps: { intro: undefined as string | undefined } },
  );
  await act(async () => result.current.sendMessage('Hi'));

  await rerender({ intro: 'Late intro' });

  expect(result.current.messages.some((m) => m.text === 'Hi')).toBe(true);
  expect(result.current.messages.some((m) => m.text === 'Late intro')).toBe(false);
});
