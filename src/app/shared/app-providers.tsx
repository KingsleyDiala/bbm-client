'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { HeroUIProvider } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { QUERY_CONFIG } from '@/config/query-config';
import ColorPresetInitializer from '@/components/settings/color-preset-initializer';

const AppProviders = ({ children }: { children: React.ReactNode }) => {
  // Use useState to create QueryClient once and persist it across renders
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: QUERY_CONFIG,
        },
      })
  );

  const router = useRouter();

  return (
    <QueryClientProvider client={queryClient}>
      <HeroUIProvider locale="de-De" navigate={router.push}>
        <ColorPresetInitializer />
        {children}
      </HeroUIProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default AppProviders;
