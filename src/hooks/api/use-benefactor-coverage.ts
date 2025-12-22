import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  benefactorConfigApiHelper,
  TStudentBenefactorConfig,
  CreateStudentBenefactorConfigRequest,
  UpdateStudentBenefactorConfigRequest,
  CoverageSplit,
  CoverageCategory,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';

/**
 * Helper to extract API error message with fallback
 */
const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
};

/**
 * Helper to extract API success message with fallback
 */
const getSuccessMessage = (
  response: { message?: string },
  fallback: string
): string => {
  return response?.message || fallback;
};

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Hook to fetch benefactor configurations for a specific student
 */
export const useStudentBenefactorConfigs = (
  studentId: string | undefined,
  options?: { enabled?: boolean }
) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TStudentBenefactorConfig[], Error>(
    [QUERY_KEYS.STUDENT_BENEFACTOR_CONFIGS, studentId],
    async () => {
      if (!studentId) throw new Error('Student ID is required');
      const response = await benefactorConfigApiHelper.getByStudent(studentId);
      return response.data.data || [];
    },
    {
      enabled: options?.enabled !== false && !!studentId,
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('benefactorCoverage.errors.fetchFailed')
        );
        console.error('Error fetching benefactor configs:', message);
      },
    }
  );
};

/**
 * Hook to calculate coverage split for a booking
 * This is used in the booking confirmation modal to preview how costs will be split
 */
export const useCalculateCoverage = (
  params: {
    studentId: string | undefined;
    category: CoverageCategory;
    amount: number;
  },
  options?: { enabled?: boolean }
) => {
  const t = useTranslations('creditTransactions');

  return useQuery<CoverageSplit[], Error>(
    [
      QUERY_KEYS.COVERAGE_CALCULATION,
      params.studentId,
      params.category,
      params.amount,
    ],
    async () => {
      if (!params.studentId) throw new Error('Student ID is required');
      const response = await benefactorConfigApiHelper.calculateCoverage(
        params.studentId,
        { line_item: { category: params.category, amount: params.amount } }
      );
      return response.data.data || [];
    },
    {
      enabled:
        options?.enabled !== false &&
        !!params.studentId &&
        !!params.category &&
        params.amount > 0,
      staleTime: 30000, // 30 seconds
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('benefactorCoverage.errors.calculateFailed')
        );
        console.error('Error calculating coverage:', message);
      },
    }
  );
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to add a benefactor coverage configuration for a student
 */
export const useAddBenefactorConfig = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TStudentBenefactorConfig,
    Error,
    { studentId: string; data: CreateStudentBenefactorConfigRequest }
  >(
    async ({ studentId, data }) => {
      const response = await benefactorConfigApiHelper.create(studentId, data);
      return response.data.data;
    },
    {
      onSuccess: (response, { studentId }) => {
        const message = getSuccessMessage(
          response as any,
          t('benefactorCoverage.success.added')
        );
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.STUDENT_BENEFACTOR_CONFIGS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.COVERAGE_CALCULATION]);
        queryClient.invalidateQueries([QUERY_KEYS.BENEFACTORS]);
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('benefactorCoverage.errors.addFailed')
        );
        toast.error(message);
        console.error('Error adding benefactor config:', message);
      },
    }
  );
};

/**
 * Hook to update a benefactor coverage configuration
 */
export const useUpdateBenefactorConfig = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TStudentBenefactorConfig,
    Error,
    {
      configId: string;
      data: UpdateStudentBenefactorConfigRequest;
      studentId?: string;
    }
  >(
    async ({ configId, data }) => {
      const response = await benefactorConfigApiHelper.update(configId, data);
      return response.data.data;
    },
    {
      onSuccess: (response, { studentId }) => {
        const message = getSuccessMessage(
          response as any,
          t('benefactorCoverage.success.updated')
        );
        toast.success(message);

        // Invalidate related queries
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BENEFACTOR_CONFIGS,
            studentId,
          ]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.COVERAGE_CALCULATION]);
        queryClient.invalidateQueries([QUERY_KEYS.BENEFACTORS]);
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('benefactorCoverage.errors.updateFailed')
        );
        toast.error(message);
        console.error('Error updating benefactor config:', message);
      },
    }
  );
};

/**
 * Hook to delete a benefactor coverage configuration
 */
export const useDeleteBenefactorConfig = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<void, Error, { configId: string; studentId?: string }>(
    async ({ configId }) => {
      await benefactorConfigApiHelper.delete(configId);
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(t('benefactorCoverage.success.deleted'));

        // Invalidate related queries
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BENEFACTOR_CONFIGS,
            studentId,
          ]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.COVERAGE_CALCULATION]);
        queryClient.invalidateQueries([QUERY_KEYS.BENEFACTORS]);
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('benefactorCoverage.errors.deleteFailed')
        );
        toast.error(message);
        console.error('Error deleting benefactor config:', message);
      },
    }
  );
};

// ============================================================================
// UTILITY HOOKS
// ============================================================================

/**
 * Hook to get total coverage percentage for a student across all benefactors
 */
export const useStudentTotalCoverage = (studentId: string | undefined) => {
  const { data: configs, ...rest } = useStudentBenefactorConfigs(studentId);

  const totalCoverage = configs?.reduce((sum, config) => {
    return sum + (config.coverage_percentage || 0);
  }, 0);

  const hasFullCoverage = totalCoverage === 100;
  const hasPartialCoverage =
    totalCoverage !== undefined && totalCoverage > 0 && totalCoverage < 100;
  const studentPays = totalCoverage !== undefined ? 100 - totalCoverage : 100;

  return {
    ...rest,
    data: configs,
    totalCoverage,
    hasFullCoverage,
    hasPartialCoverage,
    studentPays,
  };
};
