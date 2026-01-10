/**
 * Session API Helper
 * API functions for managing active sessions across devices
 */

import { accountApi } from '@/utils/api-core';
import type {
  ActiveSession,
  ActiveSessionsResponse,
  RevokeSessionResponse,
  LogoutAllResponse,
} from '@/types/session';

/**
 * Get all active sessions for the current user
 * Returns sessions with device info and indicates which is the current session
 */
export async function getActiveSessions(): Promise<{
  sessions: ActiveSession[];
  total: number;
}> {
  const response = await accountApi.get('/accounts/sessions');
  return (response.data as ActiveSessionsResponse).data;
}

/**
 * Revoke (end) a specific session
 * Cannot revoke the current session - use logout instead
 * @param sessionId - ID of the session to revoke
 */
export async function revokeSession(
  sessionId: string
): Promise<RevokeSessionResponse> {
  const response = await accountApi.delete(`/accounts/sessions/${sessionId}`);
  return response.data as RevokeSessionResponse;
}

/**
 * Logout from all devices except the current one
 * Revokes all other sessions
 */
export async function logoutAllDevices(): Promise<LogoutAllResponse> {
  const response = await accountApi.post('/accounts/logout-all');
  return response.data as LogoutAllResponse;
}

/**
 * Session API object for convenient imports
 */
export const sessionApiHelper = {
  getActiveSessions,
  revokeSession,
  logoutAllDevices,
};

export default sessionApiHelper;
