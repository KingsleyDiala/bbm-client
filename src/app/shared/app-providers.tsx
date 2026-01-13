'use client';

import React, { useState } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  QueryCache,
  MutationCache,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { HeroUIProvider } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { QUERY_CONFIG } from '@/config/query-config';
import ColorPresetInitializer from '@/components/settings/color-preset-initializer';
import { BlockedTransactionProvider } from '@/hooks/use-blocked-transaction';

const AppProviders = ({ children }: { children: React.ReactNode }) => {
  // Use useState to create QueryClient once and persist it across renders
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error, query) => {
            // Log query errors for debugging (replaces individual onError callbacks)
            console.error(
              `[Query Error] ${query.queryKey.join('/')}: ${error.message}`
            );
          },
        }),
        mutationCache: new MutationCache({
          onError: (error, _variables, _context, mutation) => {
            // Log mutation errors for debugging
            console.error(
              `[Mutation Error] ${mutation.options.mutationKey?.join('/') || 'unknown'}: ${error.message}`
            );
          },
        }),
        defaultOptions: {
          queries: QUERY_CONFIG,
        },
      })
  );

  const router = useRouter();

  return (
    <QueryClientProvider client={queryClient}>
      <HeroUIProvider locale="de-De" navigate={router.push}>
        <BlockedTransactionProvider>
          <ColorPresetInitializer />
          {children}
        </BlockedTransactionProvider>
      </HeroUIProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default AppProviders;
