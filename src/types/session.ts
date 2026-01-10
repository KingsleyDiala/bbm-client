/**
 * Session management types
 * Based on ba-server API responses for session management
 */

/**
 * Active session information with device details
 */
export interface ActiveSession {
  /** Session ID */
  id: string;
  /** Device ID associated with this session */
  device_id: string;
  /** Device name (e.g., "iPhone 15 Pro", "Desktop") */
  device: string;
  /** Browser name (e.g., "Safari", "Chrome") */
  browser: string;
  /** Operating system (e.g., "iOS 17.2", "Windows 11") */
  os: string;
  /** Location string (e.g., "Berlin, Germany") */
  location: string;
  /** IP address */
  ip_address: string;
  /** Session creation timestamp (ISO string) */
  created_at: string;
  /** Last activity timestamp (ISO string) */
  last_active_at: string;
  /** Whether this is the current session */
  is_current: boolean;
}

/**
 * Response from GET /accounts/sessions
 */
export interface ActiveSessionsResponse {
  success: boolean;
  message: string;
  data: {
    sessions: ActiveSession[];
    total: number;
  };
}

/**
 * Response from DELETE /accounts/sessions/:sessionId
 */
export interface RevokeSessionResponse {
  success: boolean;
  message: string;
}

/**
 * Response from POST /accounts/logout-all
 */
export interface LogoutAllResponse {
  success: boolean;
  message: string;
}
