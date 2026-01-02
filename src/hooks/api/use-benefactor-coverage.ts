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
 * Hook to get total coverage percentage for a student across all benefactors.
 * Only counts active configurations within their valid date range.
 *
 * Coverage types:
 * - FULL: Always counts as 100%
 * - PERCENTAGE: Uses the coverage_percentage value
 * - FIXED_AMOUNT: Not percentage-based, tracked separately
 * - CATEGORY_SPECIFIC: Not percentage-based, tracked separately
 *
 * IMPORTANT: If a student has benefactors assigned but NO configs exist,
 * this is treated as FULL coverage (benefactor pays 100%).
 * Configs are only needed to customize coverage (percentage, limits, etc.)
 */
export const useStudentTotalCoverage = (
  studentId: string | undefined,
  options?: { benefactorCount?: number }
) => {
  const { data: configs, ...rest } = useStudentBenefactorConfigs(studentId);

  // Filter to only active configs within valid date range
  const now = new Date();
  const activeConfigs = configs?.filter((config) => {
    if (!config.is_active) return false;

    const validFrom = new Date(config.valid_from);
    if (validFrom > now) return false;

    if (config.valid_until) {
      const validUntil = new Date(config.valid_until);
      if (validUntil < now) return false;
    }

    return true;
  });

  // Check if student has benefactors but no configs (implicit full coverage)
  const hasBenefactorsWithoutConfig =
    (options?.benefactorCount ?? 0) > 0 && (!configs || configs.length === 0);

  // Calculate percentage-based coverage (FULL and PERCENTAGE types)
  let percentageCoverage = activeConfigs?.reduce((sum, config) => {
    if (config.coverage_type === 'FULL') {
      return sum + 100;
    }
    if (config.coverage_type === 'PERCENTAGE') {
      return sum + (config.coverage_percentage || 0);
    }
    // FIXED_AMOUNT and CATEGORY_SPECIFIC are not percentage-based
    return sum;
  }, 0);

  // If benefactors exist but no configs, treat as 100% coverage
  if (hasBenefactorsWithoutConfig) {
    percentageCoverage = 100;
  }

  // Cap at 100% (in case multiple FULL configs or overlapping percentages)
  const totalCoverage =
    percentageCoverage !== undefined ? Math.min(percentageCoverage, 100) : 0;

  // Check for non-percentage coverage (FIXED_AMOUNT, CATEGORY_SPECIFIC)
  const hasFixedAmountCoverage = activeConfigs?.some(
    (config) => config.coverage_type === 'FIXED_AMOUNT' && config.fixed_amount
  );
  const hasCategorySpecificCoverage = activeConfigs?.some(
    (config) => config.coverage_type === 'CATEGORY_SPECIFIC'
  );

  const hasFullCoverage = totalCoverage >= 100 || hasBenefactorsWithoutConfig;
  const hasPartialCoverage =
    totalCoverage > 0 && totalCoverage < 100 && !hasBenefactorsWithoutConfig;

  // Student pays the remainder (but if there's fixed amount coverage, it's more complex)
  const studentPays = hasFullCoverage ? 0 : 100 - totalCoverage;

  return {
    ...rest,
    data: configs,
    activeConfigs,
    totalCoverage,
    hasFullCoverage,
    hasPartialCoverage,
    hasFixedAmountCoverage,
    hasCategorySpecificCoverage,
    hasBenefactorsWithoutConfig,
    studentPays,
  };
};
