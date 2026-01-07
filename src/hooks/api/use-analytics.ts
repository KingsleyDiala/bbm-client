import { useQuery } from "react-query";
import { AxiosError } from "axios";
import { useTranslations } from "next-intl";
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
 * Common query options for analytics hooks
 */
const ANALYTICS_QUERY_OPTIONS = {
  staleTime: 5 * 60 * 1000, // 5 minutes - analytics data doesn't change frequently
  cacheTime: 10 * 60 * 1000, // 10 minutes cache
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
  const t = useTranslations("analytics");

  return useQuery<OverviewAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_OVERVIEW, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getOverview(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching overview analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<StudentAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_STUDENTS, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getStudentAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching student analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<LessonAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_LESSONS, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getLessonAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching lesson analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<InstructorAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_INSTRUCTORS, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getInstructorAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching instructor analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<InstructorOwnAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_INSTRUCTOR_OWN, instructorId, params],
    async () => {
      if (!instructorId) throw new Error("Instructor ID required");
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getInstructorOwnAnalytics(
        instructorId,
        params
      );
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!instructorId && !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching instructor own analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<ExamAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_EXAMS, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getExamAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching exam analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<FinancialAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_FINANCIAL, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getFinancialAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching financial analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<VehicleAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_VEHICLES, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getVehicleAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching vehicle analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<BookingConversionAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_BOOKING_CONVERSION, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getBookingConversionAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching booking conversion analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<CancellationAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_CANCELLATIONS, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getCancellationAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching cancellation analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<StudentRetentionAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_RETENTION, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getStudentRetentionAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching student retention analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<InstructorUtilizationAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_UTILIZATION, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getInstructorUtilizationAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching instructor utilization analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<TestCenterAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_TEST_CENTERS, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getTestCenterAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching test center analytics:", message);
      },
    }
  );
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
  const t = useTranslations("analytics");

  return useQuery<DocumentComplianceAnalyticsResponse, Error>(
    [QUERY_KEYS.ANALYTICS_COMPLIANCE, params],
    async () => {
      if (!params) throw new Error("Query params required");
      const response = await AnalyticsApiHelper.getDocumentComplianceAnalytics(params);
      return response.data.data;
    },
    {
      ...ANALYTICS_QUERY_OPTIONS,
      enabled: !!params && (options?.enabled ?? true),
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchFailed"));
        console.error("Error fetching document compliance analytics:", message);
      },
    }
  );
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
