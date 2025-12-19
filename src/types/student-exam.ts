/**
 * Exam type - Theory or Practical
 */
export enum ExamType {
  THEORY = 'THEORY',
  PRACTICAL = 'PRACTICAL',
}

/**
 * Exam result status
 */
export enum ExamResult {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

/**
 * Test center information from TestPlanner
 */
export type TTestCenter = {
  id: string;
  name: string;
  address?: string;
  city?: string;
};

/**
 * Simplified TestPlanner data for exam responses
 */
export type TExamTestPlanner = {
  id: string;
  type: string;
  date: string;
  seats_available: number;
  seats_booked: number;
  status: string;
  test_center?: TTestCenter;
};

/**
 * Simplified class data for exam responses
 */
export type TExamClass = {
  id: string;
  name: string;
  description?: string | null;
};

/**
 * Student exam record
 */
export type TStudentExam = {
  id: string;
  student_id: string;
  class_id: string;
  test_planner_id: string | null;
  exam_type: ExamType;
  scheduled_date: string;
  actual_date: string | null;
  result: ExamResult | null;
  attempt_number: number;
  examiner_name: string | null;
  exam_location: string | null;
  notes: string | null;
  fee_amount: number | null;
  fee_paid: boolean;
  created_at: string;
  updated_at: string;
  class?: TExamClass;
  test_planner?: TExamTestPlanner | null;
};

/**
 * Exam statistics by class
 */
export type TExamStatsByClass = {
  classId: string;
  count: number;
  maxAttempts: number;
};

/**
 * Exam statistics response
 */
export type TExamStats = {
  total: number;
  passed: number;
  failed: number;
  cancelled: number;
  noShow: number;
  pending: number;
  passRate: number | null;
  byType: {
    THEORY: number;
    PRACTICAL: number;
  };
  byClass: TExamStatsByClass[];
};

/**
 * Create exam request body
 */
export type CreateStudentExamBody = {
  class_id: string;
  exam_type: ExamType;
  scheduled_date: string;
  test_planner_id?: string;
  examiner_name?: string;
  exam_location?: string;
  notes?: string;
  fee_amount?: number;
};

/**
 * Update exam request body - all fields optional
 */
export type UpdateStudentExamBody = {
  scheduled_date?: string;
  actual_date?: string;
  result?: ExamResult;
  test_planner_id?: string;
  examiner_name?: string;
  exam_location?: string;
  notes?: string;
  fee_amount?: number;
  fee_paid?: boolean;
};

/**
 * API response wrapper
 */
export type StudentExamApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

/**
 * Student eligibility check response
 */
export type TStudentEligibility = {
  canTakeExam: boolean;
  canStartTraining: boolean;
  errors: string[];
  warnings: string[];
};

/**
 * Individual eligibility check result
 */
export type TEligibilityCheckResult = {
  passed: boolean;
  reason?: string;
};

/**
 * All eligibility checks for a test plan
 */
export type TEligibilityChecks = {
  ageCheck?: TEligibilityCheckResult;
  complianceCheck?: TEligibilityCheckResult;
  prerequisiteCheck?: TEligibilityCheckResult;
  duplicateCheck?: TEligibilityCheckResult;
  applicationCheck?: TEligibilityCheckResult;
  trainingProgressCheck?: TEligibilityCheckResult;
  documentSignatureCheck?: TEligibilityCheckResult;
};

/**
 * Eligibility status for a specific class on a test plan
 */
export type TClassEligibility = {
  canBook: boolean;
  reasons: string[];
  checks: TEligibilityChecks;
};

/**
 * Eligibility data keyed by class ID
 */
export type TTestPlanEligibility = {
  [classId: string]: TClassEligibility;
};

/**
 * Parameters for fetching available test plans
 */
export type GetAvailablePlansParams = {
  student_id?: string;
  include_eligibility?: boolean;
};
