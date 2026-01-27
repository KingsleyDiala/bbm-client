import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/config/query-config";
import AnalyticsApiHelper from "@/data/api/helper/fahrschule/analytics";
import type {
  AnalyticsQueryParams,
  OverviewAnalyticsResponse,
  StudentAnalyticsResponse,
  LessonAnalyticsResponse,
  InstructorAnalyticsResponse,
  InstructorOwnAnalyticsResponse,
  ExamAnalyticsResponse,
  FinancialAnalyticsResponse,
  VehicleAnalyticsResponse,
  BookingConversionAnalyticsResponse,
  CancellationAnalyticsResponse,
  StudentRetentionAnalyticsResponse,
  InstructorUtilizationAnalyticsResponse,
  TestCenterAnalyticsResponse,
  DocumentComplianceAnalyticsResponse,
} from "@/types/analytics";

/**
 * Common query options for analytics hooks
 */
const ANALYTICS_QUERY_OPTIONS = {
  staleTime: 5 * 60 * 1000, // 5 minutes - analytics data doesn't change frequently
  gcTime: 10 * 60 * 1000, // 10 minutes cache
  refetchOnWindowFocus: false, // Don't refetch on focus - expensive queries
};

// ============================================================================
// OVERVIEW ANALYTICS
// ============================================================================

/**
 * Hook to fetch dashboard overview KPIs
 * @requires READ_ANALYTICS permission
 */
export const useAnalyticsOverview = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<OverviewAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_OVERVIEW, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getOverview(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// STUDENT ANALYTICS
// ============================================================================

/**
 * Hook to fetch student analytics
 * @requires READ_ANALYTICS permission
 */
export const useStudentAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<StudentAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_STUDENTS, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getStudentAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// LESSON ANALYTICS
// ============================================================================

/**
 * Hook to fetch lesson analytics
 * @requires READ_ANALYTICS permission
 */
export const useLessonAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<LessonAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_LESSONS, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getLessonAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// INSTRUCTOR ANALYTICS
// ============================================================================

/**
 * Hook to fetch all instructors analytics
 * @requires READ_ANALYTICS permission
 */
export const useInstructorAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<InstructorAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_INSTRUCTORS, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getInstructorAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

/**
 * Hook to fetch single instructor analytics (own data)
 * @requires READ_ANALYTICS or READ_OWN_ANALYTICS (for self)
 */
export const useInstructorOwnAnalytics = (
  instructorId: string | null | undefined,
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<InstructorOwnAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_INSTRUCTOR_OWN, instructorId, params],
    queryFn: async () => {
      if (!instructorId) throw new Error("Instructor ID required");
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getInstructorOwnAnalytics(
        instructorId,
        params
      );
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!instructorId && !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// EXAM ANALYTICS
// ============================================================================

/**
 * Hook to fetch exam analytics
 * @requires READ_ANALYTICS permission
 */
export const useExamAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<ExamAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_EXAMS, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getExamAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// FINANCIAL ANALYTICS
// ============================================================================

/**
 * Hook to fetch financial analytics
 * @requires READ_FINANCIAL_ANALYTICS permission
 */
export const useFinancialAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<FinancialAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_FINANCIAL, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getFinancialAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// VEHICLE ANALYTICS
// ============================================================================

/**
 * Hook to fetch vehicle analytics
 * @requires READ_ANALYTICS permission
 */
export const useVehicleAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<VehicleAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_VEHICLES, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getVehicleAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// BOOKING CONVERSION ANALYTICS
// ============================================================================

/**
 * Hook to fetch booking conversion analytics
 * @requires READ_ANALYTICS permission
 */
export const useBookingConversionAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<BookingConversionAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_BOOKING_CONVERSION, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getBookingConversionAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// CANCELLATION ANALYTICS
// ============================================================================

/**
 * Hook to fetch cancellation analytics
 * @requires READ_ANALYTICS permission
 */
export const useCancellationAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<CancellationAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_CANCELLATIONS, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getCancellationAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// STUDENT RETENTION ANALYTICS
// ============================================================================

/**
 * Hook to fetch student retention analytics
 * @requires READ_ANALYTICS permission
 */
export const useStudentRetentionAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<StudentRetentionAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_RETENTION, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getStudentRetentionAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// INSTRUCTOR UTILIZATION ANALYTICS
// ============================================================================

/**
 * Hook to fetch instructor utilization analytics
 * @requires READ_ANALYTICS permission
 */
export const useInstructorUtilizationAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<InstructorUtilizationAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_UTILIZATION, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getInstructorUtilizationAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// TEST CENTER ANALYTICS
// ============================================================================

/**
 * Hook to fetch test center performance analytics
 * @requires READ_ANALYTICS permission
 */
export const useTestCenterAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<TestCenterAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_TEST_CENTERS, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getTestCenterAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// DOCUMENT COMPLIANCE ANALYTICS
// ============================================================================

/**
 * Hook to fetch document compliance analytics
 * @requires READ_ANALYTICS permission
 */
export const useDocumentComplianceAnalytics = (
  params: AnalyticsQueryParams | null,
  options?: { enabled?: boolean }
) => {
  return useQuery<DocumentComplianceAnalyticsResponse, Error>({
    queryKey: [QUERY_KEYS.ANALYTICS_COMPLIANCE, params],
    queryFn: async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getDocumentComplianceAnalytics(params);
      return response.data.data;
    },
    ...ANALYTICS_QUERY_OPTIONS,
    enabled: !!params && (options?.enabled ?? true),
  });
};

// ============================================================================
// UTILITY HOOKS
// ============================================================================

/**
 * Hook to create analytics query params with date range
 * Provides a convenient way to create params with presets
 */
export const useAnalyticsParams = (initialParams?: Partial<AnalyticsQueryParams>) => {
  const today = new Date();

  // Helper to format date as ISO string (YYYY-MM-DD)
  const formatDate = (date: Date): string => {
    return date.toISOString().split("T")[0];
  };

  // Create default params for last 30 days
  const defaultParams: AnalyticsQueryParams = {
    start_date:
      initialParams?.start_date ||
      formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30)),
    end_date: initialParams?.end_date || formatDate(today),
    branch_id: initialParams?.branch_id,
    granularity: initialParams?.granularity || "daily",
  };

  return defaultParams;
};

/**
 * Date range preset options for analytics filters
 */
export const DATE_RANGE_PRESETS = {
  LAST_7_DAYS: "last_7_days",
  LAST_30_DAYS: "last_30_days",
  THIS_MONTH: "this_month",
  LAST_MONTH: "last_month",
  LAST_3_MONTHS: "last_3_months",
  THIS_YEAR: "this_year",
  CUSTOM: "custom",
} as const;

export type DateRangePreset = (typeof DATE_RANGE_PRESETS)[keyof typeof DATE_RANGE_PRESETS];

/**
 * Get date range from preset
 */
export const getDateRangeFromPreset = (
  preset: DateRangePreset
): { start_date: string; end_date: string } => {
  const today = new Date();
  const formatDate = (date: Date): string => date.toISOString().split("T")[0];

  switch (preset) {
    case DATE_RANGE_PRESETS.LAST_7_DAYS:
      return {
        start_date: formatDate(
          new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)
        ),
        end_date: formatDate(today),
      };

    case DATE_RANGE_PRESETS.LAST_30_DAYS:
      return {
        start_date: formatDate(
          new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30)
        ),
        end_date: formatDate(today),
      };

    case DATE_RANGE_PRESETS.THIS_MONTH:
      return {
        start_date: formatDate(new Date(today.getFullYear(), today.getMonth(), 1)),
        end_date: formatDate(today),
      };

    case DATE_RANGE_PRESETS.LAST_MONTH: {
      const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      return {
        start_date: formatDate(lastMonth),
        end_date: formatDate(lastDayOfLastMonth),
      };
    }

    case DATE_RANGE_PRESETS.LAST_3_MONTHS:
      return {
        start_date: formatDate(
          new Date(today.getFullYear(), today.getMonth() - 3, today.getDate())
        ),
        end_date: formatDate(today),
      };

    case DATE_RANGE_PRESETS.THIS_YEAR:
      return {
        start_date: formatDate(new Date(today.getFullYear(), 0, 1)),
        end_date: formatDate(today),
      };

    case DATE_RANGE_PRESETS.CUSTOM:
    default:
      // Default to last 30 days for custom
      return {
        start_date: formatDate(
          new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30)
        ),
        end_date: formatDate(today),
      };
  }
};
