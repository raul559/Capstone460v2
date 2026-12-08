import { act, renderHook } from '@testing-library/react-native';

import { sendAssistantMessage } from '@/api/assistant';
import { ApiError } from '@/api/v2-client';
import { useChatMessages } from '@/features/assistant/hooks/use-chat-messages';

jest.mock('@/hooks/use-require-access-token', () => ({
  useRequireAccessToken: () => async () => 'token-123',
}));
jest.mock('@/api/assistant', () => ({ sendAssistantMessage: jest.fn() }));

const send = jest.mocked(sendAssistantMessage);
const REPLY = { reply: 'A mole is…', provider: 'gemini', model: 'm', prompt_version: 'assistant-v1' };

beforeEach(() => send.mockReset());

it('starts with the suggested question in the message box, unsent', async () => {
  const { result } = await renderHook(() => useChatMessages({ initialDraft: 'What is melanoma?' }));

  expect(result.current.message).toBe('What is melanoma?');
  expect(send).not.toHaveBeenCalled();
});

it('opens with the context intro once it loads, replacing the generic greeting', async () => {
  const { result, rerender } = await renderHook(
    ({ intro }: { intro?: string }) => useChatMessages({ intro }),
    { initialProps: { intro: undefined as string | undefined } },
  );
  expect(result.current.messages[0].text).toMatch(/^Hello!/);

  await rerender({ intro: 'This conversation is about your analysis.' });

  expect(result.current.messages.map((m) => m.text)).toEqual(['This conversation is about your analysis.']);
});

it('sends the question with the settled conversation and subject, then shows the reply', async () => {
  send.mockResolvedValue(REPLY);
  const { result } = await renderHook(() =>
    useChatMessages({ intro: 'About your result.', subject: { analysisId: 'a1' } }),
  );

  await act(async () => result.current.sendMessage('  What does it mean?  '));

  expect(send).toHaveBeenCalledWith(
    'token-123',
    'What does it mean?',
    [{ role: 'assistant', text: 'About your result.' }],
    { analysisId: 'a1' },
  );
  expect(result.current.messages.slice(-2).map((m) => [m.sender, m.text, m.status])).toEqual([
    ['user', 'What does it mean?', undefined],
    ['assistant', 'A mole is…', undefined],
  ]);
  expect(result.current.isReplying).toBe(false);
});

it('shows a failure as a failed message, never an answer, and retries once without duplicating', async () => {
  send.mockRejectedValueOnce(new ApiError('assistant_unavailable')).mockResolvedValueOnce(REPLY);
  const { result } = await renderHook(() => useChatMessages({ intro: 'Intro.' }));

  await act(async () => result.current.sendMessage('Hi'));
  const failed = result.current.messages.at(-1);
  expect(failed?.status).toBe('failed');
  expect(failed?.text).toMatch(/Your result is unchanged/);

  await act(async () => result.current.retry(failed!)); // eslint-disable-line @typescript-eslint/no-non-null-assertion -- asserted just above

  expect(send).toHaveBeenLastCalledWith('token-123', 'Hi', [{ role: 'assistant', text: 'Intro.' }], {});
  expect(result.current.messages.map((m) => m.text)).toEqual(['Intro.', 'Hi', 'A mole is…']);
});

it('does not rewrite the conversation once the user has sent a message', async () => {
  send.mockResolvedValue(REPLY);
  const { result, rerender } = await renderHook(
    ({ intro }: { intro?: string }) => useChatMessages({ intro }),
    { initialProps: { intro: undefined as string | undefined } },
  );
  await act(async () => result.current.sendMessage('Hi'));

  await rerender({ intro: 'Late intro' });

  expect(result.current.messages.some((m) => m.text === 'Late intro')).toBe(false);
});
