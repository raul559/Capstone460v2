import { newUuid } from '@/utils/new-uuid';

it('returns distinct version 4 UUIDs the API accepts', () => {
  const first = newUuid();

  expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(newUuid()).not.toBe(first);
});
