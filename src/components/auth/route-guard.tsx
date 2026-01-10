'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Spinner } from '@heroui/react';
import useAuth from '@/hooks/use-auth';
import { canAccessRoute } from '@/utils/permission-matcher';

interface RouteGuardProps {
  children: React.ReactNode;
}

/**
 * RouteGuard Component
 *
 * Protects routes based on the centralized route-permission configuration.
 * Redirects users to /access-denied if they don't have the required permissions.
 *
 * This component should be used inside the dashboard layout, after authentication
 * has been verified.
 *
 * @see /src/config/route-permissions.ts for route permission configuration
 * @see /src/utils/permission-matcher.ts for permission matching logic
 */
export function RouteGuard({ children }: RouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, isAuthenticated, permissions, account } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // Wait for auth to finish loading
    if (isLoading) {
      return;
    }

    // If not authenticated, the dashboard layout will handle redirect
    if (!isAuthenticated) {
      setIsChecking(false);
      return;
    }

    // Check if the current route is the access-denied page
    // Always allow access to the access-denied page to prevent redirect loops
    if (pathname === '/access-denied') {
      setIsAuthorized(true);
      setIsChecking(false);
      return;
    }

    // Check if user can access the current route
    const result = canAccessRoute(pathname, permissions, account);

    if (result.allowed) {
      setIsAuthorized(true);
      setIsChecking(false);
    } else {
      // Redirect to access-denied page with proper async error handling
      const performRedirect = async () => {
        try {
          await router.replace('/access-denied');
          // Keep checking state true to show loading while redirecting
        } catch (error) {
          // If redirect fails, show access denied state
          console.error('Failed to redirect to access-denied:', error);
          setIsAuthorized(false);
          setIsChecking(false);
        }
      };
      performRedirect();
    }
  }, [pathname, isLoading, isAuthenticated, permissions, account, router]);

  // Show loading spinner while checking permissions
  if (isLoading || isChecking) {
    return (
      <div className="flex min-h-[calc(100vh-200px)] items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  // If not authorized, don't render children (redirect is in progress)
  if (!isAuthorized) {
    return (
      <div className="flex min-h-[calc(100vh-200px)] items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  // Render children if authorized
  return <>{children}</>;
}

export default RouteGuard;
