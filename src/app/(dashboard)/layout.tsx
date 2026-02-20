'use client';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useLayout } from '@/hooks/use-layout';
import HydrogenLayout from '@/layouts/hydrogen/layout';
import HeliumLayout from '@/layouts/helium/helium-layout';
import BerylLiumLayout from '@/layouts/beryllium/beryllium-layout';
import LithiumLayout from '@/layouts/lithium/lithium-layout';
import { useIsMounted } from '@/hooks/use-is-mounted';
import { Spinner } from '@heroui/react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { RouteGuard } from '@/components/auth';
import WelcomeWizardTrigger from '@/app/shared/onboarding/welcome-wizard-trigger';

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { layout } = useLayout();
  const isMounted = useIsMounted();
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/auth/sign-in');
    }
  }, [isAuthenticated, loading, router]);

  // Show loading state while component is mounting (hydration), checking auth, or loading layout
  if (!isMounted || loading || !layout) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  // Don't render dashboard if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  // Wrap children with RouteGuard for permission-based access control
  const protectedChildren = (
    <RouteGuard>
      <WelcomeWizardTrigger />
      {children}
    </RouteGuard>
  );

  // Render appropriate layout based on user preferences
  // Use switch statement to ensure only one layout renders
  switch (layout) {
    case LAYOUT_OPTIONS.HELIUM:
      return <HeliumLayout>{protectedChildren}</HeliumLayout>;
    case LAYOUT_OPTIONS.LITHIUM:
      return <LithiumLayout>{protectedChildren}</LithiumLayout>;
    case LAYOUT_OPTIONS.BERYLLIUM:
      return <BerylLiumLayout>{protectedChildren}</BerylLiumLayout>;
    case LAYOUT_OPTIONS.HYDROGEN:
    default:
      // Default to Hydrogen layout for authenticated users
      return <HydrogenLayout>{protectedChildren}</HydrogenLayout>;
  }
}
