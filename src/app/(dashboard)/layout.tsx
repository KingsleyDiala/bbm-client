'use client';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useLayout } from '@/hooks/use-layout';
import HydrogenLayout from '@/layouts/hydrogen/layout';
import HeliumLayout from '@/layouts/helium/helium-layout';
import BerylLiumLayout from '@/layouts/beryllium/beryllium-layout';

import { useIsMounted } from '@/hooks/use-is-mounted';
import LithiumLayout from '@/layouts/lithium/lithium-layout';
import { useSession } from 'next-auth/react';

import { setAuthorization } from '@/utils/api-core';

import OtherPagesLayout from '../(other-pages)/layout';

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session }: { session?: any; data: any } = useSession();
  const { layout } = useLayout();
  const isMounted = useIsMounted();

  if (session?.user) {
    setAuthorization(session?.user?.apiToken);
  }

  if (!isMounted) {
    return null;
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
