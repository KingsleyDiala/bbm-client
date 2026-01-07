import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import type {
  AnalyticsQueryParams,
  AnalyticsApiResponse,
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
} from '@/types/analytics';

/**
 * Analytics API Helper
 *
 * Provides methods to fetch analytics data from the backend.
 * All methods require authentication and appropriate RBAC permissions.
 */
const AnalyticsApiHelper = {
  /**
   * Get dashboard overview KPIs
   * @requires READ_ANALYTICS permission
   */
  getOverview: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<OverviewAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/overview', params);
  },

  /**
   * Get student analytics
   * @requires READ_ANALYTICS permission
   */
  getStudentAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<StudentAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/students', params);
  },

  /**
   * Get lesson analytics
   * @requires READ_ANALYTICS permission
   */
  getLessonAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<LessonAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/lessons', params);
  },

  /**
   * Get all instructors analytics
   * @requires READ_ANALYTICS permission
   */
  getInstructorAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<InstructorAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/instructors', params);
  },

  /**
   * Get single instructor analytics (own data)
   * @requires READ_ANALYTICS or READ_OWN_ANALYTICS (for self)
   */
  getInstructorOwnAnalytics: async (
    instructorId: string,
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<InstructorOwnAnalyticsResponse>>> => {
    return accountApi.get(`/fahrschule/analytics/instructors/${instructorId}`, params);
  },

  /**
   * Get exam analytics
   * @requires READ_ANALYTICS permission
   */
  getExamAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<ExamAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/exams', params);
  },

  /**
   * Get financial analytics
   * @requires READ_FINANCIAL_ANALYTICS permission
   */
  getFinancialAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<FinancialAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/financial', params);
  },

  /**
   * Get vehicle analytics
   * @requires READ_ANALYTICS permission
   */
  getVehicleAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<VehicleAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/vehicles', params);
  },

  // ============================================================================
  // PHASE 2+ ANALYTICS
  // ============================================================================

  /**
   * Get booking conversion analytics
   * @requires READ_ANALYTICS permission
   */
  getBookingConversionAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<BookingConversionAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/bookings', params);
  },

  /**
   * Get cancellation analytics
   * @requires READ_ANALYTICS permission
   */
  getCancellationAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<CancellationAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/cancellations', params);
  },

  /**
   * Get student retention analytics
   * @requires READ_ANALYTICS permission
   */
  getStudentRetentionAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<StudentRetentionAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/retention', params);
  },

  /**
   * Get instructor utilization analytics
   * @requires READ_ANALYTICS permission
   */
  getInstructorUtilizationAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<InstructorUtilizationAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/utilization', params);
  },

  /**
   * Get test center performance analytics
   * @requires READ_ANALYTICS permission
   */
  getTestCenterAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<TestCenterAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/test-centers', params);
  },

  /**
   * Get document compliance analytics
   * @requires READ_ANALYTICS permission
   */
  getDocumentComplianceAnalytics: async (
    params: AnalyticsQueryParams
  ): Promise<AxiosResponse<AnalyticsApiResponse<DocumentComplianceAnalyticsResponse>>> => {
    return accountApi.get('/fahrschule/analytics/compliance', params);
  },
};

export default AnalyticsApiHelper;
