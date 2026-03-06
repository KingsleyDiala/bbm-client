import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';

// ============================================================================
// Types
// ============================================================================

export type LeaveRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type BlockReason = 'VACATION' | 'SICK_LEAVE' | 'PERSONAL_DAY' | 'TRAINING' | 'OTHER';

export interface LeaveRequest {
  id: string;
  instructor_id: string;
  leave_type: BlockReason;
  start_date: string;
  end_date: string;
  total_days: number;
  notes?: string;
  status: LeaveRequestStatus;
  reviewer_id?: string;
  reviewer_notes?: string;
  responded_at?: string;
  created_at: string;
  updated_at: string;
  instructor: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    image?: { url: string } | null;
  };
  reviewer?: {
    id: string;
    name: string;
  };
}

export interface LeaveRequestsResponse {
  data: LeaveRequest[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AppointmentConflict {
  id: string;
  start_time: string;
  end_time: string;
  type: string;
  student_name?: string;
}

// ============================================================================
// API Helper
// ============================================================================

export const leaveRequestApiHelper = {
  getAll: async (params?: {
    page?: number;
    pageSize?: number;
    status?: LeaveRequestStatus;
    instructor_id?: string;
  }): Promise<AxiosResponse<LeaveRequestsResponse>> => {
    return accountApi.get('/fahrschule/leave-requests', params);
  },

  getOne: async (id: string): Promise<AxiosResponse<{ data: LeaveRequest }>> => {
    return accountApi.get(`/fahrschule/leave-requests/${id}`);
  },

  getConflicts: async (
    id: string
  ): Promise<AxiosResponse<{ data: { conflicts: AppointmentConflict[]; hasConflicts: boolean } }>> => {
    return accountApi.get(`/fahrschule/leave-requests/${id}/conflicts`);
  },

  approve: async (
    id: string,
    data?: { reviewer_notes?: string }
  ): Promise<AxiosResponse<{ message: string; data: LeaveRequest }>> => {
    return accountApi.patch(`/fahrschule/leave-requests/${id}/approve`, data);
  },

  reject: async (
    id: string,
    data?: { reviewer_notes?: string }
  ): Promise<AxiosResponse<{ message: string; data: LeaveRequest }>> => {
    return accountApi.patch(`/fahrschule/leave-requests/${id}/reject`, data);
  },
};
