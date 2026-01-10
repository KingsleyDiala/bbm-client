import { accountApi } from '@/utils/api-core';
import type { TStudent, TTrainingAppointment } from 'store/fs-manager/types';
import { TBenefactor } from './benefactor';

// ============================================================================
// ENUMS
// ============================================================================

/**
 * Type of credit transaction
 */
export enum CreditTransactionType {
  TOP_UP = 'TOP_UP', // Money added to student's balance (payment received)
  DEDUCTION = 'DEDUCTION', // Money charged for services
  ADJUSTMENT = 'ADJUSTMENT', // Manual balance adjustment by admin
  REFUND = 'REFUND', // Refund of a previous transaction
}

/**
 * Invoice type categorization
 */
export enum InvoiceType {
  ADVANCE_PAYMENT = 'ADVANCE_PAYMENT', // Payment received in advance (Vorauszahlung)
  SERVICE = 'SERVICE', // Standard service invoice (Rechnung)
  CREDIT_NOTE = 'CREDIT_NOTE', // Credit memo/reversal (Gutschrift)
  STATEMENT = 'STATEMENT', // Monthly statement summary (Kontoauszug)
}

/**
 * Invoice lifecycle states
 */
export enum InvoiceStatus {
  DRAFT = 'DRAFT', // Invoice created but not sent
  SENT = 'SENT', // Invoice sent to student/benefactor
  PAID = 'PAID', // Invoice fully paid
  OVERDUE = 'OVERDUE', // Past due date, not fully paid
  VOID = 'VOID', // Cancelled/voided invoice
}

/**
 * Payment type/method categories
 */
export enum PaymentType {
  CASH = 'CASH',
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
}

/**
 * Coverage category for training expenses
 */
export enum CoverageCategory {
  THEORY = 'THEORY', // Theory lessons
  PRACTICE = 'PRACTICE', // Practical driving lessons
  SPECIAL_TRIP = 'SPECIAL_TRIP', // Special drives (Autobahn, night, rural)
  FEE = 'FEE', // Administrative fees
  EXAM = 'EXAM', // Exam fees
  MATERIAL = 'MATERIAL', // Learning materials
  ALL = 'ALL', // Covers all categories
}

/**
 * How a benefactor covers student expenses
 */
export enum CoverageType {
  FULL = 'FULL', // 100% coverage
  PERCENTAGE = 'PERCENTAGE', // Percentage-based (e.g., 80%)
  FIXED_AMOUNT = 'FIXED_AMOUNT', // Fixed monthly/total amount
  CATEGORY_SPECIFIC = 'CATEGORY_SPECIFIC', // Different rules per category
}

/**
 * Discount type for coupons
 */
export enum DiscountType {
  PERCENTAGE = 'PERCENTAGE', // Percentage discount (e.g., 10%)
  FIXED_AMOUNT = 'FIXED_AMOUNT', // Fixed amount discount (e.g., €50)
}

// ============================================================================
// API HELPER
// ============================================================================

export const creditTransactionApiHelper = {
  // Student Balance
  getStudentBalance: async (studentId: string) => {
    const response = await accountApi.get(
      `/fahrschule/payments/students/${studentId}/balance`
    );
    return response;
  },

  // Check Booking Eligibility
  canBook: async (studentId: string) => {
    const response = await accountApi.get(
      `/fahrschule/payments/students/${studentId}/can-book`
    );
    return response;
  },

  // Get Student Transactions
  getStudentTransactions: async (
    studentId: string,
    params?: {
      page?: number;
      limit?: number;
      type?: CreditTransactionType;
      startDate?: string;
      endDate?: string;
    }
  ) => {
    const response = await accountApi.get(
      `/fahrschule/payments/students/${studentId}/transactions`,
      params
    );
    return response;
  },

  // Top-Up (Add Credit)
  topUp: async (studentId: string, data: TopUpRequest) => {
    const response = await accountApi.post(
      `/fahrschule/payments/students/${studentId}/top-up`,
      data
    );
    return response;
  },

  // Deduct (Charge Student)
  deduct: async (studentId: string, data: DeductRequest) => {
    const response = await accountApi.post(
      `/fahrschule/payments/students/${studentId}/deduct`,
      data
    );
    return response;
  },

  // Refund Transaction
  refund: async (transactionId: string, data: RefundRequest) => {
    const response = await accountApi.post(
      `/fahrschule/payments/transactions/${transactionId}/refund`,
      data
    );
    return response;
  },

  // Record Invoice Payment
  recordInvoicePayment: async (
    invoiceId: string,
    data: InvoicePaymentRequest
  ) => {
    const response = await accountApi.post(
      `/fahrschule/payments/invoices/${invoiceId}/pay`,
      data
    );
    return response;
  },

  // Legacy endpoints (kept for backward compatibility during migration)
  getAll: async (params?: any) => {
    const response = await accountApi.get(
      `/fahrschule/credit-transactions`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await accountApi.get(
      `/fahrschule/credit-transactions/${id}`,
      params
    );
    return response;
  },
  create: async (data: CreateCreditTransactionType) => {
    const response = await accountApi.post(
      `/fahrschule/credit-transactions`,
      data
    );
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await accountApi.patch(
      `/fahrschule/credit-transactions/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const idsArray = Array.isArray(ids) ? ids : [ids];
    const response = await accountApi.delete(
      `/fahrschule/credit-transactions`,
      { data: { ids: idsArray } }
    );
    return response;
  },
};

// ============================================================================
// INVOICE LINE ITEMS API HELPER (Phase 4)
// ============================================================================

export const invoiceLineItemsApiHelper = {
  getAll: async (invoiceId: string) => {
    const response = await accountApi.get(
      `/fahrschule/invoices/${invoiceId}/line-items`
    );
    return response;
  },

  getOne: async (id: string) => {
    const response = await accountApi.get(
      `/fahrschule/invoice-line-items/${id}`
    );
    return response;
  },

  create: async (invoiceId: string, data: CreateInvoiceLineItemRequest) => {
    const response = await accountApi.post(
      `/fahrschule/invoices/${invoiceId}/line-items`,
      data
    );
    return response;
  },

  update: async (id: string, data: UpdateInvoiceLineItemRequest) => {
    const response = await accountApi.put(
      `/fahrschule/invoice-line-items/${id}`,
      data
    );
    return response;
  },

  delete: async (id: string) => {
    const response = await accountApi.delete(
      `/fahrschule/invoice-line-items/${id}`
    );
    return response;
  },
};

// ============================================================================
// PAYMENT REMINDERS API HELPER (Phase 5)
// ============================================================================

export const paymentRemindersApiHelper = {
  getByInvoice: async (invoiceId: string) => {
    const response = await accountApi.get(
      `/fahrschule/invoices/${invoiceId}/reminders`
    );
    return response;
  },

  send: async (invoiceId: string, data: CreatePaymentReminderRequest) => {
    const response = await accountApi.post(
      `/fahrschule/invoices/${invoiceId}/reminders`,
      data
    );
    return response;
  },

  getOverdueInvoices: async () => {
    const response = await accountApi.get(
      `/fahrschule/payment-reminders/overdue`
    );
    return response;
  },

  processReminders: async () => {
    const response = await accountApi.post(
      `/fahrschule/payment-reminders/process`
    );
    return response;
  },

  clearRestriction: async (studentId: string) => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/clear-restriction`
    );
    return response;
  },
};

// ============================================================================
// STUDENT BENEFACTOR CONFIG API HELPER (Phase 6)
// ============================================================================

export const benefactorConfigApiHelper = {
  getByStudent: async (studentId: string) => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/benefactor-configs`
    );
    return response;
  },

  getOne: async (id: string) => {
    const response = await accountApi.get(
      `/fahrschule/benefactor-configs/${id}`
    );
    return response;
  },

  create: async (
    studentId: string,
    data: CreateStudentBenefactorConfigRequest
  ) => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/benefactor-configs`,
      data
    );
    return response;
  },

  update: async (id: string, data: UpdateStudentBenefactorConfigRequest) => {
    const response = await accountApi.put(
      `/fahrschule/benefactor-configs/${id}`,
      data
    );
    return response;
  },

  delete: async (id: string) => {
    const response = await accountApi.delete(
      `/fahrschule/benefactor-configs/${id}`
    );
    return response;
  },

  calculateCoverage: async (
    studentId: string,
    data: CalculateCoverageRequest
  ) => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/calculate-coverage`,
      data
    );
    return response;
  },
};

// ============================================================================
// REQUEST TYPES
// ============================================================================

export type TopUpRequest = {
  amount: number; // Must be positive
  description?: string; // Max 500 chars
  gateway_provider?: string; // e.g., "PayPal", "Stripe", "Cash"
  gateway_reference?: string; // External payment ID
};

export type DeductRequest = {
  amount: number; // Must be positive
  description?: string; // Service description
  invoice_id?: string; // Link to invoice
};

export type RefundRequest = {
  amount: number; // Must be positive, cannot exceed original
  reason?: string; // Max 500 chars
};

export type InvoicePaymentRequest = {
  amount: number; // Must be positive
  gateway_provider?: string;
  gateway_reference?: string;
};

export type CreateCreditTransactionType = {
  date: string;
  payment_method_id: string;
  student_id?: string;
  benefactor_id?: string;
  amount: number;
  email_invoice: boolean;
  description: string;
  type: CreditTransactionType;
};

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export type StudentBalanceResponse = {
  success: boolean;
  data: {
    balance: number; // Positive = credit, Negative = owes money
  };
};

export type CanBookResponse = {
  success: boolean;
  data: {
    canBook: boolean;
    reason?: string; // Only present if canBook is false
    balance: number; // Current balance
  };
};

export type TransactionsResponse = {
  success: boolean;
  data: {
    transactions: TCreditTransaction[];
    total: number;
  };
};

// ============================================================================
// ENTITY TYPES
// ============================================================================

export type TCreditTransaction = {
  id: string;
  student_id: string | null;
  amount: number; // Positive for credits, negative for debits
  type: CreditTransactionType;
  description: string | null;
  created_at: string;
  date: string | null;

  // Payment gateway info (when applicable)
  gateway_reference: string | null;
  gateway_provider: string | null;

  // Refund info (when type is REFUND)
  refund_reason: string | null;
  original_transaction_id: string | null;

  // Legacy fields (for backward compatibility)
  deleted_at?: string;
  archived_at?: string;
  appointment_id?: string;
  payment_method_id?: string;
  invoice_id?: string;

  // Relationships
  student?: TStudent;
  benefactor_id?: string | null;
  benefactor?: TBenefactor | null;
  appointment?: TTrainingAppointment;
  payment_method?: TPaymentMethod;
  invoice?: TTrainingInvoice | null;
  original_transaction?: TCreditTransaction | null;
  refund_transactions?: TCreditTransaction[];
};

export type TPaymentMethod = {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  deleted_at?: Date;
  archived_at?: Date;
};

export type TTrainingInvoice = {
  id: string;
  invoice_number: number;
  issue_date: Date;
  due_date: Date;
  student_id?: string | null;
  benefactor_id?: string | null;
  status: InvoiceStatus;
  payment_type: PaymentType;
  note?: string | null;
  invoice_type: InvoiceType;

  // Itemized totals
  subtotal: number | null;
  tax_amount: number | null;
  total_amount: number | null;
  amount_paid: number | null;
  balance_due: number | null;
  paid_at: string | null;

  // Timestamps
  created_at: Date;
  updated_at?: Date | null;
  deleted_at?: Date | null;
  archived_at?: Date | null;

  // Additional fields
  invoice_number_formatted?: string | null;
  delivery_date?: Date | null;

  // Relationships
  credit_transactions: TCreditTransaction[];
  benefactor?: TBenefactor | null;
  student?: TStudent | null;
  file_id?: string | null;
  file?: File | null;
  line_items?: TInvoiceLineItem[];
  invoice_line_items?: TInvoiceLineItem[]; // Backend sends this name
  reminders?: TPaymentReminder[];
  is_booking_restricted?: boolean;
};

// ============================================================================
// INVOICE LINE ITEM TYPES (Phase 4)
// ============================================================================

export type TInvoiceLineItem = {
  id: string;
  invoice_id: string;
  description: string;
  category: CoverageCategory;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  line_total: number;
  line_tax: number;
  appointment_id: string | null;
  price_list_item_id: string | null;
  class_id: string | null;
  coupon_id: string | null;
  discount_amount: number | null;
  created_at: string;
  updated_at: string | null;
};

export type CreateInvoiceLineItemRequest = {
  description: string;
  quantity?: number;
  unit_price: number;
  tax_rate?: number;
  category?: CoverageCategory;
  appointment_id?: string;
  price_list_item_id?: string;
  class_id?: string;
  coupon_id?: string;
  discount_amount?: number;
};

export type UpdateInvoiceLineItemRequest =
  Partial<CreateInvoiceLineItemRequest>;

export type InvoiceLineItemsResponse = {
  success: boolean;
  data: TInvoiceLineItem[];
};

export type InvoiceLineItemResponse = {
  success: boolean;
  data: TInvoiceLineItem;
};

// ============================================================================
// PAYMENT REMINDER TYPES (Phase 5)
// ============================================================================

export enum ReminderType {
  FIRST_REMINDER = 'FIRST_REMINDER',
  SECOND_REMINDER = 'SECOND_REMINDER',
  THIRD_REMINDER = 'THIRD_REMINDER',
  FINAL_NOTICE = 'FINAL_NOTICE',
}

export type TPaymentReminder = {
  id: string;
  invoice_id: string;
  student_id: string | null;
  benefactor_id: string | null;
  reminder_type: ReminderType;
  sent_at: string;
  sent_to_email: string;
  email_sent: boolean;
  email_error: string | null;
  booking_restricted: boolean;
  restriction_applied_at: string | null;
  restriction_lifted_at: string | null;
  created_at: string;
  invoice?: TTrainingInvoice;
  student?: TStudent;
};

export type CreatePaymentReminderRequest = {
  reminder_type: ReminderType;
};

export type PaymentRemindersResponse = {
  success: boolean;
  data: TPaymentReminder[];
};

export type PaymentReminderResponse = {
  success: boolean;
  data: TPaymentReminder;
};

export type OverdueInvoicesResponse = {
  success: boolean;
  data: {
    invoices: TTrainingInvoice[];
    total: number;
  };
};

// ============================================================================
// STUDENT BENEFACTOR CONFIG TYPES (Phase 6)
// ============================================================================

export type TStudentBenefactorConfig = {
  id: string;
  student_id: string;
  benefactor_id: string;
  coverage_type: CoverageType;
  coverage_percentage: number | null;
  fixed_amount: number | null;
  max_amount: number | null;
  category_rules: Record<CoverageCategory, number> | null;
  priority: number;
  valid_from: string;
  valid_until: string | null;
  is_active: boolean;
  total_covered: number;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
  student?: TStudent;
  benefactor?: TBenefactor;
};

export type CreateStudentBenefactorConfigRequest = {
  benefactor_id: string;
  coverage_type: CoverageType;
  coverage_percentage?: number;
  fixed_amount?: number;
  max_amount?: number;
  category_rules?: Record<string, number>;
  priority?: number;
  valid_from?: string;
  valid_until?: string;
  is_active?: boolean;
};

export type UpdateStudentBenefactorConfigRequest =
  Partial<CreateStudentBenefactorConfigRequest>;

export type StudentBenefactorConfigsResponse = {
  success: boolean;
  data: TStudentBenefactorConfig[];
};

export type StudentBenefactorConfigResponse = {
  success: boolean;
  data: TStudentBenefactorConfig;
};

export type CalculateCoverageRequest = {
  line_item: {
    amount: number;
    category: CoverageCategory;
  };
};

export type CoverageSplit = {
  benefactorId: string | null;
  benefactorName: string;
  amount: number;
  reason: string;
};

export type CalculateCoverageResponse = {
  success: boolean;
  data: CoverageSplit[];
};

// ============================================================================
// COUPON TYPES
// ============================================================================

export type TCoupon = {
  id: string;
  code: string; // Unique coupon code (uppercase)
  name: string; // Display name
  description: string | null;

  // Discount configuration
  discount_type: DiscountType;
  discount_value: number; // The discount (10 for 10% or €10)

  // Restrictions
  applicable_categories: CoverageCategory[];
  class_ids: string[];
  min_purchase_amount: number | null;
  max_discount_amount: number | null;

  // Usage limits
  max_uses: number | null; // Total uses (null = unlimited)
  max_uses_per_student: number | null; // Per student (null = unlimited)
  current_uses: number;

  // Validity period
  valid_from: string;
  valid_until: string | null; // Null = no expiry
  is_active: boolean;

  // Timestamps
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;

  // Relationships
  redemptions?: TCouponRedemption[];
};

export type TCouponRedemption = {
  id: string;
  coupon_id: string;
  student_id: string;
  transaction_id: string;
  discount_applied: number;
  redeemed_at: string;
  coupon?: TCoupon;
};

export type ValidateCouponRequest = {
  code: string;
  student_id: string;
  purchase_amount?: number;
  category?: CoverageCategory;
};

export type ValidateCouponResponse = {
  success: boolean;
  valid: boolean;
  message: string;
  data?: {
    discount_amount: number;
    coupon: TCoupon;
  };
};

export type RedeemCouponRequest = {
  coupon_id: string;
  student_id: string;
  transaction_id: string;
  discount_applied: number;
};

export type CreateCouponRequest = {
  code: string;
  name: string;
  description?: string;
  discount_type: DiscountType;
  discount_value: number;
  max_discount_amount?: number;
  min_purchase_amount?: number;
  valid_from?: string;
  valid_until?: string;
  max_uses?: number;
  max_uses_per_student?: number;
  applicable_categories?: CoverageCategory[];
  is_active?: boolean;
};

export type UpdateCouponRequest = Partial<CreateCouponRequest>;
