import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { accountApi } from '@/utils/api-core';

/**
 * Custom hook to manage API authentication tokens
 * This hook uses NextAuth session and sets the token on the API client
 * Use this hook in your app's root layout or main components
 */
export function useApiAuth() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') {
      // Session is still loading, don't set anything yet
      return;
    }

    if (session?.accessToken) {
      // Set the access token on the API client
      accountApi.setSessionToken(session.accessToken);
    } else {
      // Clear the token if no session or no access token
      accountApi.setSessionToken(null);
    }
  }, [session, status]);

  return {
    session,
    status,
    isAuthenticated: !!session?.accessToken,
    accessToken: session?.accessToken,
  };
}
