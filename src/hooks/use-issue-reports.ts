'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';

// Types
export type IssueReportStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_CUSTOMER'
  | 'RESOLVED'
  | 'CLOSED';

export type IssueCategory = 'BUG' | 'FEATURE_REQUEST' | 'UI_UX' | 'PERFORMANCE';
export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  priority: IssuePriority;
  status: IssueReportStatus;
  jira_ticket_key: string | null;
  jira_ticket_url: string | null;
  created_at: string;
  updated_at: string;
  screenshot: {
    id: string;
    url: string;
  } | null;
}

export interface CreateIssueReportInput {
  title: string;
  description: string;
  category: IssueCategory;
  priority: IssuePriority;
  screenshots?: Array<{
    base64: string;
    filename: string;
  }>;
  device_info: {
    model: string;
    osName: string;
    osVersion: string;
    appVersion: string;
    platform: 'web' | 'ios' | 'android';
  };
  user_context?: {
    currentScreen?: string;
    userName?: string;
  };
}

interface IssueReportsResponse {
  success: boolean;
  message: string;
  data: IssueReport[];
  meta: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

interface CreateIssueReportResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    jira_ticket_key: string | null;
    created_at: string;
  };
}

// Query keys
export const issueReportQueryKeys = {
  all: ['issue-reports'] as const,
  list: (page?: number, limit?: number) =>
    [...issueReportQueryKeys.all, 'list', { page, limit }] as const,
  detail: (id: string) => [...issueReportQueryKeys.all, 'detail', id] as const,
};

// Fetch issue reports
async function fetchIssueReports(
  page = 1,
  limit = 20
): Promise<IssueReportsResponse> {
  const response = await api.get<IssueReportsResponse>(
    `/issue-reports?page=${page}&limit=${limit}`
  );
  return response.data;
}

// Create issue report
async function createIssueReport(
  input: CreateIssueReportInput
): Promise<CreateIssueReportResponse> {
  const response = await api.post<CreateIssueReportResponse>(
    '/issue-reports',
    input
  );
  return response.data;
}

// Hook for fetching issue reports
export function useIssueReports(page = 1, limit = 20) {
  return useQuery({
    queryKey: issueReportQueryKeys.list(page, limit),
    queryFn: () => fetchIssueReports(page, limit),
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Hook for creating issue reports
export function useCreateIssueReport() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations();

  return useMutation({
    mutationFn: createIssueReport,
    onSuccess: (data) => {
      // Invalidate the list query to refetch
      queryClient.invalidateQueries({
        queryKey: issueReportQueryKeys.all,
      });
      toast.success(data.message);
    },
    onError: (error: any) => {
      showError(
        error.response?.data?.message || error.message || t('error.general'),
        { title: t('error.title') }
      );
    },
  });
}

// Delete issue report
async function deleteIssueReport(
  id: string
): Promise<{ success: boolean; message: string }> {
  const response = await api.delete<{ success: boolean; message: string }>(
    `/issue-reports/${id}`
  );
  return response.data;
}

// Hook for deleting issue reports
export function useDeleteIssueReport() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations();

  return useMutation({
    mutationFn: deleteIssueReport,
    onSuccess: (data) => {
      // Invalidate the list query to refetch
      queryClient.invalidateQueries({
        queryKey: issueReportQueryKeys.all,
      });
      toast.success(data.message);
    },
    onError: (error: any) => {
      showError(
        error.response?.data?.message || error.message || t('error.general'),
        { title: t('error.title') }
      );
    },
  });
}
