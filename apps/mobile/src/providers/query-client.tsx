import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';

/** Server-state cache for /api/v2 data (TanStack Query, per CLAUDE.md's mobile stack). */
export function AppQueryClientProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // One retry for transient network errors; auth and validation errors are not retried.
          queries: { retry: 1, staleTime: 30_000 },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
