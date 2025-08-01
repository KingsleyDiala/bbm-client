'use client';

import React from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { HeroUIProvider } from '@heroui/react';
import { QUERY_CONFIG } from '@/config/query-config';

const AppProviders = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: QUERY_CONFIG,
    },
  });
  return (
    <QueryClientProvider client={queryClient}>
      <HeroUIProvider locale="de-De">{children}</HeroUIProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default AppProviders;
