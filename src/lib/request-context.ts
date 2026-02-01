/**
 * Request Context Utilities
 * Provides session tracking and request identification for audit trails
 */

import { v4 as uuidv4 } from 'uuid';

const SESSION_ID_KEY = 'x-session-id';

/**
 * Get or create a session ID for the current browser session
 * The session ID persists across page reloads but resets when the browser is closed
 */
export function getSessionId(): string {
  if (typeof window === 'undefined') {
    return 'ssr';
  }

  let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = uuidv4();
    sessionStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  return sessionId;
}

/**
 * Generate a unique request ID for tracing individual requests
 */
export function generateRequestId(): string {
  return uuidv4();
}

/**
 * Clear the session ID (e.g., on logout)
 */
export function clearSessionId(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(SESSION_ID_KEY);
  }
}
