'use client';

import React from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { HeroUIProvider } from '@heroui/react';
import { AlertDialogProvider } from './alert-dialog-provider';
import { QUERY_CONFIG } from '@/config/query-config';
import { useReactQueryFocusManager } from '@/hooks/use-react-query-focus-manager';

const AppProviders = ({ children }: { children: React.ReactNode }) => {
  useReactQueryFocusManager();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: QUERY_CONFIG,
    },
  });
  return (
    <QueryClientProvider client={queryClient}>
      <HeroUIProvider locale="de-De">
        <AlertDialogProvider>{children}</AlertDialogProvider>
      </HeroUIProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default AppProviders;
