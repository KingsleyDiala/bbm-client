'use client';

import { useApiAuth } from '@/hooks/useApiAuth';

/**
 * Client component that manages API authentication
 * This component should be included in the app layout to automatically
 * sync NextAuth session with the API client
 */
export default function ApiAuthManager() {
  // This hook will automatically set/clear the API auth token
  // based on the NextAuth session state
  useApiAuth();

  // This component doesn't render anything
  return null;
}
