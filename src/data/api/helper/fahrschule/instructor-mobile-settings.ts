/**
 * Instructor Mobile Settings API
 * Admin management of instructor mobile access settings
 */

import { accountApi } from '@/utils/api-core';

// ============================================================================
// Types
// ============================================================================

export interface InstructorMobileSettings {
  id: string;
  instructor_id: string;
  mobile_access_enabled: boolean;
  push_notifications_enabled: boolean;
  availability_self_edit: boolean;
  student_contact_visible: boolean;
  lesson_management_mode: 'FULL' | 'READ_ONLY';
  document_access_enabled: boolean;
  offline_caching_enabled: boolean;
  created_at: string;
  updated_at: string | null;
}

export interface InstructorMobileSettingsUpdate {
  mobile_access_enabled?: boolean;
  push_notifications_enabled?: boolean;
  availability_self_edit?: boolean;
  student_contact_visible?: boolean;
  lesson_management_mode?: 'FULL' | 'READ_ONLY';
  document_access_enabled?: boolean;
  offline_caching_enabled?: boolean;
}

export interface MobileSession {
  id: string;
  browser: string;
  os: string;
  device_type: string;
  last_active: string;
  created_at: string;
}

export interface MobileSettingsResponse {
  settings: InstructorMobileSettings;
  sessions: MobileSession[];
  total_sessions: number;
  last_login: string | null;
}

// ============================================================================
// API Functions
// ============================================================================

const BASE = '/fahrschule/instructors';

const instructorMobileSettingsApi = {
  getSettings: (instructorId: string) =>
    accountApi.get<{ success: boolean; data: MobileSettingsResponse }>(
      `${BASE}/${instructorId}/mobile-settings`
    ),

  updateSettings: (instructorId: string, data: InstructorMobileSettingsUpdate) =>
    accountApi.patch<{ success: boolean; message: string; data: InstructorMobileSettings }>(
      `${BASE}/${instructorId}/mobile-settings`,
      data
    ),

  revokeAllSessions: (instructorId: string) =>
    accountApi.post<{ success: boolean; message: string; data: { revoked_count: number } }>(
      `${BASE}/${instructorId}/mobile-settings/revoke-all-sessions`
    ),

  revokeSession: (instructorId: string, sessionId: string) =>
    accountApi.delete<{ success: boolean; message: string }>(
      `${BASE}/${instructorId}/mobile-settings/sessions/${sessionId}`
    ),
};

export default instructorMobileSettingsApi;
