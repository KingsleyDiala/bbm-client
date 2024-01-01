'use client';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useLayout } from '@/hooks/use-layout';
import HydrogenLayout from '@/layouts/hydrogen/layout';
import HeliumLayout from '@/layouts/helium/helium-layout';
import BerylLiumLayout from '@/layouts/beryllium/beryllium-layout';

import { useIsMounted } from '@/hooks/use-is-mounted';
import LithiumLayout from '@/layouts/lithium/lithium-layout';
import { useSession } from 'next-auth/react';

import { ApiCore, setAuthorization } from '@/utils/api-core';
import { getCookie } from 'cookies-next';

const api = new ApiCore();

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
  }) {
  const {data: session}: { session?: any, data: any} = useSession();
  const { layout } = useLayout();
  const isMounted = useIsMounted();
  
  if (!isMounted) {
    return null;
  }

  if (session?.user) {
    setAuthorization(session?.user?.apiToken);
  }

  const cookie = getCookie('jwt');

  console.log('cookie', cookie);

  async function run() {
      const response = await api.get('/fahrschule/students/student/?id=6222822512', {});
      console.log(response);
  };

  run();

  if (layout === LAYOUT_OPTIONS.HELIUM) {
    return <HeliumLayout>{children}</HeliumLayout>;
  }
  if (layout === LAYOUT_OPTIONS.LITHIUM) {
    return <LithiumLayout>{children}</LithiumLayout>;
  }
  if (layout === LAYOUT_OPTIONS.BERYLLIUM) {
    return <BerylLiumLayout>{children}</BerylLiumLayout>;
  }

  return <HydrogenLayout>{children}</HydrogenLayout>;
}
