import { useQuery, useMutation, useQueryClient } from 'react-query';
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

/**
 * Hook to fetch all license applications for a student
 */
export const useLicenseApplications = (studentId: string | undefined) => {
  const { t } = useCommonTranslation();

  return useQuery<TLicenseApplication[], Error>(
    [QUERY_KEYS.LICENSE_APPLICATIONS, studentId],
    async () => {
      if (!studentId) return [];
      const response = await licenseApplicationsApi.getAll(studentId);
      return response.data;
    },
    {
      enabled: !!studentId,
      onError: (error) => {
        toast.error(
          error.message ||
            t('toast.errors.fetchError', {
              item: t('studentEntries.licenseApplication'),
            })
        );
        console.error('Error fetching license applications:', error);
      },
    }
  );
};

/**
 * Hook to fetch a single license application
 */
export const useLicenseApplication = (
  studentId: string | undefined,
  applicationId: string | undefined
) => {
  const { t } = useCommonTranslation();

  return useQuery<TLicenseApplication, Error>(
    [QUERY_KEYS.LICENSE_APPLICATIONS, studentId, applicationId],
    async () => {
      if (!studentId || !applicationId) throw new Error('Missing IDs');
      const response = await licenseApplicationsApi.getOne(
        studentId,
        applicationId
      );
      return response.data;
    },
    {
      enabled: !!studentId && !!applicationId,
      onError: (error) => {
        toast.error(
          error.message ||
            t('toast.errors.fetchError', {
              item: t('studentEntries.licenseApplication'),
            })
        );
        console.error('Error fetching license application:', error);
      },
    }
  );
};

/**
 * Hook to create a new license application
 */
export const useCreateLicenseApplication = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<
    TLicenseApplication,
    Error,
    { studentId: string; data: CreateLicenseApplicationBody }
  >(
    async ({ studentId, data }) => {
      const response = await licenseApplicationsApi.create(studentId, data);
      return response.data;
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(
          t('toast.success.createdSuccessfully', {
            item: t('studentEntries.licenseApplication'),
          })
        );
        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.LICENSE_APPLICATIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.createFailed'));
        console.error('Error creating license application:', error);
      },
    }
  );
};

/**
 * Hook to update a license application
 */
export const useUpdateLicenseApplication = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<
    TLicenseApplication,
    Error,
    {
      studentId: string;
      applicationId: string;
      data: UpdateLicenseApplicationBody;
    }
  >(
    async ({ studentId, applicationId, data }) => {
      const response = await licenseApplicationsApi.update(
        studentId,
        applicationId,
        data
      );
      return response.data;
    },
    {
      onSuccess: (_, { studentId, applicationId }) => {
        toast.success(
          t('toast.success.updatedSuccessfully', {
            item: t('studentEntries.licenseApplication'),
          })
        );
        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.LICENSE_APPLICATIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([
          QUERY_KEYS.LICENSE_APPLICATIONS,
          studentId,
          applicationId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.updateFailed'));
        console.error('Error updating license application:', error);
      },
    }
  );
};

/**
 * Hook to delete a license application
 */
export const useDeleteLicenseApplication = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { studentId: string; applicationId: string }>(
    async ({ studentId, applicationId }) => {
      await licenseApplicationsApi.delete(studentId, applicationId);
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(t('toast.success.deleted'));
        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.LICENSE_APPLICATIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.deleteFailed'));
        console.error('Error deleting license application:', error);
      },
    }
  );
};

/**
 * Hook to fetch expired applications for a student
 */
export const useExpiredApplications = (studentId: string | undefined) => {
  return useQuery<ExpiredApplication[], Error>(
    [QUERY_KEYS.EXPIRED_LICENSE_APPLICATIONS, studentId],
    async () => {
      if (!studentId) return [];
      const response =
        await licenseApplicationsApiHelper.getExpiredApplications(studentId);
      return response.data;
    },
    {
      enabled: !!studentId,
      staleTime: 30 * 1000, // 30 seconds - check more frequently for expiry
      onError: (error) => {
        console.error('Error fetching expired applications:', error);
      },
    }
  );
};

/**
 * Hook to check reapply eligibility for a class
 */
export const useReapplyEligibility = (
  studentId: string | undefined,
  classId: string | undefined
) => {
  return useQuery<ReapplyEligibility, Error>(
    [QUERY_KEYS.REAPPLY_ELIGIBILITY, studentId, classId],
    async () => {
      if (!studentId || !classId)
        throw new Error('Student ID and Class ID are required');
      const response = await licenseApplicationsApiHelper.getReapplyEligibility(
        studentId,
        classId
      );
      return response.data;
    },
    {
      enabled: !!studentId && !!classId,
      staleTime: 60 * 1000, // 1 minute
      onError: (error) => {
        console.error('Error checking reapply eligibility:', error);
      },
    }
  );
};

/**
 * Hook to reapply for a class with expired application
 */
export const useReapplyForClass = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<
    TLicenseApplication,
    Error,
    { studentId: string; classId: string; notes?: string | null }
  >(
    async ({ studentId, classId, notes }) => {
      const response = await licenseApplicationsApiHelper.reapplyForClass(
        studentId,
        classId,
        notes
      );
      return response.data;
    },
    {
      onSuccess: (_, { studentId, classId }) => {
        toast.success(
          t('toast.success.createdSuccessfully', {
            item: t('studentEntries.licenseApplication'),
          })
        );
        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.LICENSE_APPLICATIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([
          QUERY_KEYS.EXPIRED_LICENSE_APPLICATIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([
          QUERY_KEYS.REAPPLY_ELIGIBILITY,
          studentId,
          classId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.createFailed'));
        console.error('Error reapplying for class:', error);
      },
    }
  );
};

/**
 * Hook to check exam eligibility for a class
 */
export const useExamEligibility = (
  studentId: string | undefined,
  classId: string | undefined,
  examType: 'THEORY' | 'PRACTICAL'
) => {
  return useQuery<ExamEligibilityResponse, Error>(
    [QUERY_KEYS.EXAM_ELIGIBILITY, studentId, classId, examType],
    async () => {
      if (!studentId || !classId)
        throw new Error('Student ID and Class ID are required');
      const response = await licenseApplicationsApiHelper.getExamEligibility(
        studentId,
        classId,
        examType
      );
      return response.data;
    },
    {
      enabled: !!studentId && !!classId,
      staleTime: 60 * 1000, // 1 minute
      onError: (error) => {
        console.error('Error checking exam eligibility:', error);
      },
    }
  );
};
