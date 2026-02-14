import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import licenseApplicationsApi from '@/data/api/fs-manager/license-applications-api';
import { licenseApplicationsApiHelper } from '@/data/api/helper/fahrschule/license-applications';
import {
  TLicenseApplication,
  CreateLicenseApplicationBody,
  UpdateLicenseApplicationBody,
  ExpiredApplication,
  ReapplyEligibility,
  ExamEligibilityResponse,
} from '@/types/license-application';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

/**
 * Hook to fetch all license applications for a student
 */
export const useLicenseApplications = (studentId: string | undefined) => {
  return useQuery<TLicenseApplication[], Error>({
    queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const response = await licenseApplicationsApi.getAll(studentId);
      return response.data;
    },
    enabled: !!studentId,
  });
};

/**
 * Hook to fetch a single license application
 */
export const useLicenseApplication = (
  studentId: string | undefined,
  applicationId: string | undefined
) => {
  return useQuery<TLicenseApplication, Error>({
    queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId, applicationId],
    queryFn: async () => {
      if (!studentId || !applicationId) throw new Error('Missing IDs');
      const response = await licenseApplicationsApi.getOne(
        studentId,
        applicationId
      );
      return response.data;
    },
    enabled: !!studentId && !!applicationId,
  });
};

/**
 * Hook to create a new license application
 */
export const useCreateLicenseApplication = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TLicenseApplication,
    Error,
    { studentId: string; data: CreateLicenseApplicationBody }
  >({
    mutationFn: async ({ studentId, data }) => {
      const response = await licenseApplicationsApi.create(studentId, data);
      return response.data;
    },
    onSuccess: (_, { studentId }) => {
      toast.success(
        t('toast.success.createdSuccessfully', {
          item: t('studentEntries.licenseApplication'),
        })
      );
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('toast.errors.createFailed');
      showError(message, { title: t('error') });
      console.error('Error creating license application:', error);
    },
  });
};

/**
 * Hook to update a license application
 */
export const useUpdateLicenseApplication = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TLicenseApplication,
    Error,
    {
      studentId: string;
      applicationId: string;
      data: UpdateLicenseApplicationBody;
    }
  >({
    mutationFn: async ({ studentId, applicationId, data }) => {
      const response = await licenseApplicationsApi.update(
        studentId,
        applicationId,
        data
      );
      return response.data;
    },
    onSuccess: (_, { studentId, applicationId }) => {
      toast.success(
        t('toast.success.updatedSuccessfully', {
          item: t('studentEntries.licenseApplication'),
        })
      );
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId, applicationId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('toast.errors.updateFailed');
      showError(message, { title: t('error') });
      console.error('Error updating license application:', error);
    },
  });
};

/**
 * Hook to delete a license application
 */
export const useDeleteLicenseApplication = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, { studentId: string; applicationId: string }>(
    {
      mutationFn: async ({ studentId, applicationId }) => {
        await licenseApplicationsApi.delete(studentId, applicationId);
      },
      onSuccess: (_, { studentId }) => {
        toast.success(t('toast.success.deleted'));
        // Invalidate related queries
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId],
        });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
      },
      onError: (error: any) => {
        const message =
          error.response?.data?.message ||
          error.message ||
          t('toast.errors.deleteFailed');
        showError(message, { title: t('error') });
        console.error('Error deleting license application:', error);
      },
    }
  );
};

/**
 * Hook to fetch expired applications for a student
 */
export const useExpiredApplications = (studentId: string | undefined) => {
  return useQuery<ExpiredApplication[], Error>({
    queryKey: [QUERY_KEYS.EXPIRED_LICENSE_APPLICATIONS, studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const response =
        await licenseApplicationsApiHelper.getExpiredApplications(studentId);
      return response.data;
    },
    enabled: !!studentId,
    staleTime: 30 * 1000, // 30 seconds - check more frequently for expiry
  });
};

/**
 * Hook to check reapply eligibility for a class
 */
export const useReapplyEligibility = (
  studentId: string | undefined,
  classId: string | undefined
) => {
  return useQuery<ReapplyEligibility, Error>({
    queryKey: [QUERY_KEYS.REAPPLY_ELIGIBILITY, studentId, classId],
    queryFn: async () => {
      if (!studentId || !classId)
        throw new Error('Student ID and Class ID are required');
      const response = await licenseApplicationsApiHelper.getReapplyEligibility(
        studentId,
        classId
      );
      return response.data;
    },
    enabled: !!studentId && !!classId,
    staleTime: 60 * 1000, // 1 minute
  });
};

/**
 * Hook to reapply for a class with expired application
 */
export const useReapplyForClass = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TLicenseApplication,
    Error,
    { studentId: string; classId: string; notes?: string | null }
  >({
    mutationFn: async ({ studentId, classId, notes }) => {
      const response = await licenseApplicationsApiHelper.reapplyForClass(
        studentId,
        classId,
        notes
      );
      return response.data;
    },
    onSuccess: (_, { studentId, classId }) => {
      toast.success(
        t('toast.success.createdSuccessfully', {
          item: t('studentEntries.licenseApplication'),
        })
      );
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.LICENSE_APPLICATIONS, studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.EXPIRED_LICENSE_APPLICATIONS, studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.REAPPLY_ELIGIBILITY, studentId, classId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('toast.errors.createFailed');
      showError(message, { title: t('error') });
      console.error('Error reapplying for class:', error);
    },
  });
};

/**
 * Hook to check exam eligibility for a class
 */
export const useExamEligibility = (
  studentId: string | undefined,
  classId: string | undefined,
  examType: 'THEORY' | 'PRACTICAL'
) => {
  return useQuery<ExamEligibilityResponse, Error>({
    queryKey: [QUERY_KEYS.EXAM_ELIGIBILITY, studentId, classId, examType],
    queryFn: async () => {
      if (!studentId || !classId)
        throw new Error('Student ID and Class ID are required');
      const response = await licenseApplicationsApiHelper.getExamEligibility(
        studentId,
        classId,
        examType
      );
      return response.data;
    },
    enabled: !!studentId && !!classId,
    staleTime: 60 * 1000, // 1 minute
  });
};
