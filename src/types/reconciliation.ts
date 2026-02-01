/**
 * Financial Reconciliation System Types
 */

// Enums matching backend Prisma enums
export enum DiscrepancyEntityType {
  STUDENT = 'STUDENT',
  BENEFACTOR = 'BENEFACTOR',
  INVOICE = 'INVOICE',
  APPOINTMENT = 'APPOINTMENT',
}

export enum DiscrepancyType {
  BALANCE_MISMATCH = 'BALANCE_MISMATCH',
  INVOICE_BALANCE_MISMATCH = 'INVOICE_BALANCE_MISMATCH',
  APPOINTMENT_PRICE_ERROR = 'APPOINTMENT_PRICE_ERROR',
  LEDGER_CHAIN_BROKEN = 'LEDGER_CHAIN_BROKEN',
  MISSING_LEDGER_ENTRY = 'MISSING_LEDGER_ENTRY',
  ORPHAN_LEDGER_ENTRY = 'ORPHAN_LEDGER_ENTRY',
}

export enum DiscrepancyStatus {
  PENDING = 'PENDING',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  FALSE_POSITIVE = 'FALSE_POSITIVE',
}

export enum ReconciliationRunStatus {
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  COMPLETED_WITH_ERRORS = 'COMPLETED_WITH_ERRORS',
  FAILED = 'FAILED',
}

export enum ReconciliationRunType {
  FULL = 'FULL',
  QUICK = 'QUICK',
  ONE_TIME_MIGRATION = 'ONE_TIME_MIGRATION',
}

export enum ReconciliationTrigger {
  SCHEDULED = 'SCHEDULED',
  MANUAL = 'MANUAL',
  TRANSACTION = 'TRANSACTION',
  MIGRATION = 'MIGRATION',
}

// ============================================
// Discrepancy Types
// ============================================

export interface DiscrepancyContextData {
  // Common fields
  email?: string;
  telephone?: string;
  timestamp?: string;
  // Student-specific fields
  studentName?: string;
  studentNumber?: string;
  // Benefactor-specific fields
  benefactorName?: string;
  contactPerson?: string | null;
  benefactorStatus?: string;
  // Invoice-specific fields
  invoiceNumber?: string;
  invoiceStatus?: string;
  invoiceDate?: string;
  // Appointment-specific fields
  productId?: string;
  productName?: string;
  classId?: string;
  className?: string | null;
  appointmentUnits?: number | null;
  expectedFromPriceList?: string;
  instructorName?: string | null;
  appointmentStart?: string;
  appointmentEnd?: string;
  // Balance breakdown
  breakdown?: {
    invoiceTotal?: string;
    paymentTotal?: string;
    topUpTotal?: string;
    refundTotal?: string;
    creditNoteTotal?: string;
    adjustmentTotal?: string;
  };
  // Ledger-specific fields
  brokenEntryId?: string;
  allBrokenEntries?: string[];
}

export interface FinancialDiscrepancy {
  id: string;
  entity_type: DiscrepancyEntityType;
  entity_id: string;
  discrepancy_type: DiscrepancyType;
  stored_value: string;
  calculated_value: string;
  difference: string;
  description: string;
  context_data: DiscrepancyContextData | null;
  status: DiscrepancyStatus;
  resolution_notes: string | null;
  resolved_by_id: string | null;
  resolved_at: string | null;
  detected_at: string;
  created_at: string;
  updated_at: string;
  reconciliation_run_id: string | null;
  resolved_by?: {
    id: string;
    email: string;
  } | null;
  reconciliation_run?: {
    id: string;
    run_type: ReconciliationRunType;
    triggered_by: ReconciliationTrigger;
    started_at: string;
    completed_at?: string | null;
  } | null;
}

export interface DiscrepancyFilterOptions {
  entityType?: DiscrepancyEntityType;
  status?: DiscrepancyStatus;
  startDate?: string;
  endDate?: string;
  reconciliationRunId?: string;
  page?: number;
  pageSize?: number;
}

export interface UpdateDiscrepancyInput {
  status?: DiscrepancyStatus;
  resolutionNotes?: string;
}

// ============================================
// Reconciliation Run Types
// ============================================

export interface ReconciliationRunSummary {
  students?: {
    total: number;
    checked: number;
    discrepancies: number;
  };
  benefactors?: {
    total: number;
    checked: number;
    discrepancies: number;
  };
  invoices?: {
    total: number;
    checked: number;
    discrepancies: number;
  };
  appointments?: {
    total: number;
    checked: number;
    discrepancies: number;
  };
  ledger?: {
    entriesChecked: number;
    brokenChains: number;
  };
}

export interface ReconciliationRun {
  id: string;
  run_type: ReconciliationRunType;
  status: ReconciliationRunStatus;
  entities_checked: number;
  discrepancies_found: number;
  started_at: string;
  completed_at: string | null;
  duration_ms: number | null;
  triggered_by: ReconciliationTrigger;
  triggered_by_id: string | null;
  summary: ReconciliationRunSummary | null;
  error_message: string | null;
  discrepancies?: FinancialDiscrepancy[];
}

// ============================================
// Dashboard Types
// ============================================

export interface DiscrepancyStats {
  pending: number;
  underReview: number;
  resolvedToday: number;
  totalUnresolved: number;
  byEntityType: Record<string, number>;
  byDiscrepancyType: Record<string, number>;
}

export interface ReconciliationDashboardData {
  discrepancies: DiscrepancyStats;
  lastRun: {
    id: string;
    status: ReconciliationRunStatus;
    startedAt: string;
    completedAt: string | null;
    entitiesChecked: number;
    discrepanciesFound: number;
    triggeredBy: ReconciliationTrigger;
  } | null;
}

// ============================================
// API Response Types
// ============================================

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ListDiscrepanciesResponse {
  success: boolean;
  data: FinancialDiscrepancy[];
  pagination: PaginationInfo;
}

export interface GetDiscrepancyResponse {
  success: boolean;
  data: FinancialDiscrepancy;
}

export interface UpdateDiscrepancyResponse {
  success: boolean;
  message: string;
  data: FinancialDiscrepancy;
}

export interface TriggerReconciliationResponse {
  success: boolean;
  message: string;
  data: {
    runId: string;
    status: ReconciliationRunStatus;
    startedAt: string;
  };
}

export interface ListRunsResponse {
  success: boolean;
  data: ReconciliationRun[];
  pagination: PaginationInfo;
}

export interface GetRunResponse {
  success: boolean;
  data: ReconciliationRun;
}

export interface DashboardResponse {
  success: boolean;
  data: ReconciliationDashboardData;
}

// ============================================
// Blocked Transaction Types (for Option C modal)
// ============================================

export interface BlockedTransactionError {
  entityType: 'student' | 'benefactor';
  entityId: string;
  stored: string;
  calculated: string;
  difference: string;
  message: string;
  discrepancyId?: string;
}

export interface ReconciliationProgress {
  runId: string;
  status: ReconciliationRunStatus;
  entitiesChecked: number;
  estimatedTotal: number;
  discrepanciesFound: number;
  currentPhase:
    | 'students'
    | 'benefactors'
    | 'invoices'
    | 'appointments'
    | 'ledger'
    | 'completed';
  percentComplete: number;
}

// ============================================
// Financial Ledger Types
// ============================================

export enum LedgerEntryType {
  INVOICE_ISSUED = 'INVOICE_ISSUED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  CREDIT_NOTE_APPLIED = 'CREDIT_NOTE_APPLIED',
  CREDIT_TOP_UP = 'CREDIT_TOP_UP',
  CREDIT_DEDUCTION = 'CREDIT_DEDUCTION',
  ADJUSTMENT_CREDIT = 'ADJUSTMENT_CREDIT',
  ADJUSTMENT_DEBIT = 'ADJUSTMENT_DEBIT',
  REFUND_ISSUED = 'REFUND_ISSUED',
  VOID_REVERSAL = 'VOID_REVERSAL',
}

export enum LedgerReferenceType {
  INVOICE = 'INVOICE',
  PAYMENT_RECORD = 'PAYMENT_RECORD',
  CREDIT_TRANSACTION = 'CREDIT_TRANSACTION',
  CREDIT_NOTE = 'CREDIT_NOTE',
  ADJUSTMENT = 'ADJUSTMENT',
  APPOINTMENT = 'APPOINTMENT',
}

export interface FinancialLedgerEntry {
  id: string;
  student_id: string | null;
  benefactor_id: string | null;
  entry_type: LedgerEntryType;
  amount: string;
  balance_before: string;
  balance_after: string;
  reference_type: LedgerReferenceType;
  reference_id: string;
  previous_entry_id: string | null;
  checksum: string;
  description: string;
  recorded_by_id: string | null;
  created_at: string;
  recorded_by?: {
    id: string;
    email: string;
  } | null;
}

export interface LedgerEntriesFilterOptions {
  limit?: number;
  offset?: number;
  startDate?: string;
  endDate?: string;
}

export interface LedgerEntriesResponse {
  success: boolean;
  data: FinancialLedgerEntry[];
}
