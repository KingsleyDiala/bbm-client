'use client';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useLayout } from '@/hooks/use-layout';
import HydrogenLayout from '@/layouts/hydrogen/layout';
import HeliumLayout from '@/layouts/helium/helium-layout';
import BerylLiumLayout from '@/layouts/beryllium/beryllium-layout';
import LithiumLayout from '@/layouts/lithium/lithium-layout';
import { useIsMounted } from '@/hooks/use-is-mounted';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { routes } from '@/config/routes';
import { Spinner } from '@heroui/react';

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const { layout } = useLayout();
  const isMounted = useIsMounted();
  const router = useRouter();

  // Handle authentication redirect
  useEffect(() => {
    if (isMounted && status === 'unauthenticated') {
      router.replace(routes.auth.signIn);
    } else if (isMounted && session?.error === 'RefreshTokenError') {
      signOut({ callbackUrl: '/auth/sign-in' });
    }
  }, [isMounted, status, router, session?.error]);

  // Show loading state while checking authentication or not mounted
  if (!isMounted || status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  // If no session after loading, show loading (redirect should happen via useEffect)
  if (status === 'unauthenticated' || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" variant="dots" />
      </div>
    );
  }

  // Render appropriate layout based on user preferences
  if (layout === LAYOUT_OPTIONS.HELIUM) {
    return <HeliumLayout>{children}</HeliumLayout>;
  }
  if (layout === LAYOUT_OPTIONS.LITHIUM) {
    return <LithiumLayout>{children}</LithiumLayout>;
  }
  if (layout === LAYOUT_OPTIONS.BERYLLIUM) {
    return <BerylLiumLayout>{children}</BerylLiumLayout>;
  }

  // Default to Hydrogen layout for authenticated users
  return <HydrogenLayout>{children}</HydrogenLayout>;
}
