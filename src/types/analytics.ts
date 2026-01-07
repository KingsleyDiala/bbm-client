/**
 * Analytics Types for Driving School Analytics System
 */

// ============================================================================
// Query Parameters
// ============================================================================

export interface AnalyticsQueryParams {
  start_date: string; // ISO date string (YYYY-MM-DD)
  end_date: string; // ISO date string (YYYY-MM-DD)
  branch_id?: string;
  granularity?: 'daily' | 'weekly' | 'monthly';
}

// ============================================================================
// Overview Analytics
// ============================================================================

export interface DashboardKPIs {
  total_students: number;
  active_students: number;
  new_students_this_period: number;
  total_lessons: number;
  completed_lessons: number;
  cancelled_lessons: number;
  completion_rate: number;
  exam_pass_rate: number;
  revenue: number;
  outstanding_balance: number;
}

export interface DashboardComparison {
  students_change_percent: number;
  lessons_change_percent: number;
  revenue_change_percent: number;
}

export interface OverviewAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  kpis: DashboardKPIs;
  comparison: DashboardComparison;
}

// ============================================================================
// Student Analytics
// ============================================================================

export interface StudentStatusCount {
  status: string;
  count: number;
}

export interface StudentClassCount {
  class_name: string;
  count: number;
}

export interface EnrollmentTrendItem {
  month: string;
  count: number;
}

export interface CompletionStatItem {
  status: string;
  count: number;
}

export interface StudentAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_students: number;
    new_students: number;
  };
  by_status: StudentStatusCount[];
  by_class: StudentClassCount[];
  enrollment_trend: EnrollmentTrendItem[];
  completion_stats: CompletionStatItem[];
}

// ============================================================================
// Lesson Analytics
// ============================================================================

export interface LessonStatusCount {
  status: string;
  count: number;
}

export interface LessonTypeCount {
  type: string;
  count: number;
}

export interface PeakHourItem {
  hour: number;
  count: number;
}

export interface RevenueByTypeItem {
  type: string;
  revenue: number;
}

export interface LessonAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_lessons: number;
    cancelled: number;
    late_cancellations: number;
    cancellation_rate: number;
  };
  by_status: LessonStatusCount[];
  by_type: LessonTypeCount[];
  peak_hours: PeakHourItem[];
  revenue_by_type: RevenueByTypeItem[];
}

// ============================================================================
// Instructor Analytics
// ============================================================================

export interface InstructorMetrics {
  instructor_id: string;
  name: string;
  total_lessons: number;
  completed_lessons: number;
  revenue: number;
  avg_rating: number | null;
  total_ratings: number;
}

export interface InstructorAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  instructors: InstructorMetrics[];
}

export interface InstructorOwnAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  instructor_id: string;
  totals: {
    total_lessons: number;
    unique_students: number;
    revenue: number;
    avg_rating: number | null;
    total_ratings: number;
  };
  by_status: LessonStatusCount[];
  by_type: LessonTypeCount[];
}

// ============================================================================
// Exam Analytics
// ============================================================================

export interface ExamTypeCount {
  type: string;
  count: number;
}

export interface ExamClassStats {
  class_name: string;
  total: number;
  passed: number;
  pass_rate: number;
}

export interface ExamAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_exams: number;
    passed: number;
    failed: number;
    pass_rate: number;
    first_time_pass_rate: number;
  };
  by_type: ExamTypeCount[];
  by_class: ExamClassStats[];
}

// ============================================================================
// Financial Analytics
// ============================================================================

export interface InvoiceStatusCount {
  status: string;
  count: number;
  amount: number;
}

export interface PaymentTypeCount {
  payment_type: string;
  count: number;
  amount: number;
}

export interface RevenueTrendItem {
  month: string;
  revenue: number;
  invoice_count: number;
}

export interface CreditTransactionSummary {
  type: string;
  total: number;
  count: number;
}

export interface FinancialAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_invoices: number;
    total_invoiced: number;
    total_paid: number;
    outstanding_balance: number;
  };
  by_status: InvoiceStatusCount[];
  by_payment_type: PaymentTypeCount[];
  revenue_trend: RevenueTrendItem[];
  credit_transactions: CreditTransactionSummary[];
}

// ============================================================================
// Vehicle Analytics
// ============================================================================

export interface VehicleStatusCount {
  status: string;
  count: number;
}

export interface VehicleUsageStats {
  vehicle_id: string;
  name: string;
  license_plate: string;
  total_appointments: number;
  total_hours: number;
  utilization_percent: number;
}

export interface VehicleAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_vehicles: number;
    period_days: number;
  };
  by_status: VehicleStatusCount[];
  vehicles: VehicleUsageStats[];
}

// ============================================================================
// Booking Conversion Analytics
// ============================================================================

export interface BookingConversionByInstructor {
  instructor_id: string;
  name: string;
  total_requests: number;
  approved: number;
  rejected: number;
  conversion_rate: number;
}

export interface BookingConversionTrendItem {
  period: string;
  total: number;
  approved: number;
  rejected: number;
  expired: number;
}

export interface BookingConversionAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_requests: number;
    approved: number;
    rejected: number;
    expired: number;
    pending: number;
    conversion_rate: number;
    rejection_rate: number;
    expiration_rate: number;
    avg_response_hours: number | null;
  };
  by_status: Array<{ status: string; count: number }>;
  by_instructor: BookingConversionByInstructor[];
  conversion_trend: BookingConversionTrendItem[];
}

// ============================================================================
// Cancellation Analytics
// ============================================================================

export interface CancellationByInstructor {
  instructor_id: string;
  name: string;
  total_cancellations: number;
  late_cancellations: number;
  student_cancellations: number;
  instructor_cancellations: number;
}

export interface CancellationTrendItem {
  period: string;
  total: number;
  late: number;
  by_student: number;
  by_instructor: number;
}

export interface CancellationAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_cancelled: number;
    total_appointments: number;
    cancellation_rate: number;
    late_cancellations: number;
    late_cancellation_rate: number;
    cancellation_requests: number;
  };
  by_reason: Array<{ reason: string; count: number }>;
  by_instructor: CancellationByInstructor[];
  cancellation_trend: CancellationTrendItem[];
}

// ============================================================================
// Student Retention Analytics
// ============================================================================

export interface StudentStatusMetrics {
  status: string;
  count: number;
  percentage: number;
}

export interface StudentStatusTransition {
  status: string;
  count: number;
  avg_days: number | null;
}

export interface EnrollmentTrendWithDropout {
  month: string;
  enrolled: number;
  dropped: number;
  net_change: number;
}

export interface StudentRetentionAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_students: number;
    active_students: number;
    completed_students: number;
    dropped_students: number;
    inactive_students: number;
    retention_rate: number;
    completion_rate: number;
    dropout_rate: number;
    avg_days_to_completion: number | null;
  };
  by_status: StudentStatusMetrics[];
  status_metrics: StudentStatusTransition[];
  enrollment_trend: EnrollmentTrendWithDropout[];
}

// ============================================================================
// Instructor Utilization Analytics
// ============================================================================

export interface InstructorUtilizationMetrics {
  instructor_id: string;
  name: string;
  scheduled_hours: number;
  completed_hours: number;
  cancelled_hours: number;
  blocked_days: number;
  available_hours: number;
  utilization_rate: number;
}

export interface WeeklyPatternItem {
  day: string;
  day_number: number;
  avg_hours_per_appointment: number;
  total_appointments: number;
}

export interface InstructorUtilizationAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  summary: {
    period_days: number;
    work_days: number;
    max_hours_per_instructor: number;
    total_instructors: number;
  };
  instructors: InstructorUtilizationMetrics[];
  weekly_pattern: WeeklyPatternItem[];
}

// ============================================================================
// Test Center Performance Analytics
// ============================================================================

export interface TestCenterStats {
  center_id: string;
  name: string;
  city: string;
  total_exams: number;
  passed: number;
  failed: number;
  pass_rate: number;
  theory_exams: number;
  practical_exams: number;
}

export interface TestCenterByType {
  center_name: string;
  exam_type: string;
  total: number;
  passed: number;
  pass_rate: number;
}

export interface PassRateTrendItem {
  month: string;
  total: number;
  passed: number;
  pass_rate: number;
}

export interface TestCenterAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_centers: number;
    total_exams: number;
    total_passed: number;
    total_failed: number;
    overall_pass_rate: number;
  };
  test_centers: TestCenterStats[];
  by_type: TestCenterByType[];
  pass_rate_trend: PassRateTrendItem[];
}

// ============================================================================
// Document Compliance Analytics
// ============================================================================

export interface ComplianceStatusCount {
  status: string;
  count: number;
  percentage: number;
}

export interface ComplianceByType {
  document_type: string;
  count: number;
}

export interface StudentComplianceMetrics {
  student_id: string;
  name: string;
  total_documents: number;
  verified: number;
  pending: number;
  rejected: number;
  is_compliant: boolean;
}

export interface DocumentComplianceAnalyticsResponse {
  period: {
    start: string;
    end: string;
  };
  totals: {
    total_documents: number;
    verified: number;
    pending_submission: number;
    pending_review: number;
    rejected: number;
    expiring_soon: number;
    compliance_rate: number;
    total_active_students: number;
    students_fully_compliant: number;
  };
  by_status: ComplianceStatusCount[];
  by_type: ComplianceByType[];
  student_compliance: StudentComplianceMetrics[];
}

// ============================================================================
// API Response Wrapper
// ============================================================================

export interface AnalyticsApiResponse<T> {
  success: boolean;
  data: T;
}
