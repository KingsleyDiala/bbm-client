'use client';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useLayout } from '@/hooks/use-layout';
import HydrogenLayout from '@/layouts/hydrogen/layout';
import HeliumLayout from '@/layouts/helium/helium-layout';
import BerylLiumLayout from '@/layouts/beryllium/beryllium-layout';

import { useIsMounted } from '@/hooks/use-is-mounted';
import LithiumLayout from '@/layouts/lithium/lithium-layout';
import { useSession } from 'next-auth/react';
import useCountriesStore from 'store/countries-store';
import { useQuery } from 'react-query';

import { setAuthorization } from '@/utils/api-core';
import { externalAPI } from '@/utils/api';
import { useEffect } from 'react';

import OtherPagesLayout from '../(other-pages)/layout';

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session }: { session?: any; data: any } = useSession();
  const { layout } = useLayout();
  const isMounted = useIsMounted();
  const store = useCountriesStore();

  const { isLoading } = useQuery(
    'countries',
    async () => {
      const response = await externalAPI.getCountries();
      const data = response.data;
      const countries = data.length
        ? data.map((country: any) => ({
            value: country.translations.deu.common,
            name: country.translations.deu.common,
            flag: country.flags.png,
          }))
        : [];

      // Sort countries alphabetically
      countries.sort((a: any, b: any) => {
        if (a.name < b.name) {
          return -1;
        }
        return 1;
      });
      return countries;
    },
    {
      onSuccess: (data) => {
        store.setCountries(data);
      },
      onError: (error) => {
        console.log('error', error);
        store.setError(error);
      },
      refetchInterval: 10 * 60 * 1000, // 10 minutes
    }
  );

  useEffect(() => {
    store.setIsLoading(isLoading);
  }, [isLoading]);

  if (!isMounted) {
    return null;
  }

  if (session?.user) {
    setAuthorization(session?.user?.apiToken);
  }

  if (layout === LAYOUT_OPTIONS.HELIUM && session?.user) {
    return <HeliumLayout>{children}</HeliumLayout>;
  }
  if (layout === LAYOUT_OPTIONS.LITHIUM && session?.user) {
    return <LithiumLayout>{children}</LithiumLayout>;
  }
  if (layout === LAYOUT_OPTIONS.BERYLLIUM && session?.user) {
    return <BerylLiumLayout>{children}</BerylLiumLayout>;
  }

  if (session?.user) {
    return <HydrogenLayout>{children}</HydrogenLayout>;
  } else {
    return <OtherPagesLayout>{children}</OtherPagesLayout>;
  }
}
