import { accountApi, httpClient } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

// =============================================================================
// Types
// =============================================================================

export type TPayerType = 'student' | 'benefactor';

export type TPaymentMethod = 'CASH' | 'CARD' | 'BANK_TRANSFER' | 'ONLINE';

export type TPaymentRecordStatus = 'COMPLETED' | 'VOIDED';

export type TPayerInfo = {
  id: string;
  name: string;
  email: string;
  balance: number;
  availableCredit: number;
  toPayAmount: number;
  creditLimit: number;
  bookingRestricted: boolean;
  restrictionReason?: string | null;
};

export type TUnpaidInvoice = {
  id: string;
  invoiceNumber: string;
  invoiceNumberFormatted: string;
  customerNumber: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
  isOverdue: boolean;
  note?: string | null;
};

export type TPaymentMethodEntry = {
  method: TPaymentMethod;
  amount: number;
};

export type TCalculationData = {
  amountGiven?: number;
  changeDue?: number;
  denominationBreakdown?: Record<string, number>;
};

export type TPaymentCollectionInput = {
  payerType: TPayerType;
  payerId: string;
  invoiceIds: string[];
  applyCredit: boolean;
  creditToApply?: number;
  paymentMethods: TPaymentMethodEntry[];
  calculationData?: TCalculationData | null;
  isAdvancePayment: boolean;
  advancePaymentAmount?: number;
  notes?: string;
  generateReceipt?: boolean;
  emailReceipt?: boolean;
  couponCode?: string;
  couponDiscountAmount?: number;
};

export type TPaymentAllocationResult = {
  invoiceId: string;
  invoiceNumber: string;
  amountAllocated: number;
  newStatus: string;
};

export type TPaymentCollectionResult = {
  paymentRecord: {
    id: string;
    paymentNumber: string;
    totalAmount: number;
    creditApplied: number;
    overpaymentCredited: number;
  };
  allocations: TPaymentAllocationResult[];
  receipt?: {
    id: string;
    receiptNumber: string;
  };
};

export type TPaymentCollectionSettings = {
  minimumPaymentAmount: number;
  minimumOverduePaymentPercent: number;
  allowAdvancePayments: boolean;
  autoApplyCreditToInvoices: boolean;
};

// Smart Top-Up: Preview of how advance payment will be allocated
export type TAdvancePaymentPreviewInvoice = {
  id: string;
  invoiceNumber: string;
  dueDate: string;
  balanceDue: number;
  isOverdue: boolean;
};

export type TAdvancePaymentPreview = {
  paymentAmount: number;
  hasOpenInvoices: boolean;
  totalOutstanding: number;
  invoicesToFullyPay: Array<TAdvancePaymentPreviewInvoice>;
  invoiceToPartiallyPay?: TAdvancePaymentPreviewInvoice & {
    amountToPay: number;
    remainingAfterPayment: number;
  };
  remainingCredit: number;
  remainingDebt: number;
};

export type TPaymentRecord = {
  id: string;
  payment_number: string;
  payment_prefix: string;
  payment_year: number;
  payment_sequence: number;
  student_id?: string | null;
  benefactor_id?: string | null;
  total_amount: number;
  credit_applied: number;
  overpayment_credited: number;
  payment_methods: TPaymentMethodEntry[];
  calculation_data?: TCalculationData | null;
  recorded_by_id: string;
  notes?: string | null;
  status: TPaymentRecordStatus;
  created_at: string;
  updated_at: string;
  voided_at?: string | null;
  void_reason?: string | null;
  student?: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
  benefactor?: {
    id: string;
    name: string;
  } | null;
  allocations: {
    amount: number;
    invoice_id: string;
  }[];
  receipt?: {
    receipt_number: string;
  } | null;
};

// API Responses
export type TPayerInfoResponse = {
  success: boolean;
  data: TPayerInfo;
};

export type TUnpaidInvoicesResponse = {
  success: boolean;
  data: TUnpaidInvoice[];
};

export type TPaymentCollectionResponse = {
  success: boolean;
  message: string;
  data: TPaymentCollectionResult;
};

export type TPaymentCollectionSettingsResponse = {
  success: boolean;
  data: TPaymentCollectionSettings;
};

export type TAdvancePaymentPreviewResponse = {
  success: boolean;
  data: TAdvancePaymentPreview;
};

export type TPaymentRecordResponse = {
  success: boolean;
  data: TPaymentRecord;
};

export type TPaymentRecordsListResponse = {
  success: boolean;
  data: TPaymentRecord[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

// =============================================================================
// API Helper
// =============================================================================

export const paymentCollectionData = {
  // Get payment collection settings
  getSettings: async (): Promise<
    AxiosResponse<TPaymentCollectionSettingsResponse>
  > => {
    const response = await accountApi.get(
      '/fahrschule/payment-collection/settings'
    );
    return response;
  },

  // Get payer info (Step 1)
  getPayerInfo: async (
    payerType: TPayerType,
    payerId: string
  ): Promise<AxiosResponse<TPayerInfoResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/payment-collection/payers/${payerType}/${payerId}`
    );
    return response;
  },

  // Get unpaid invoices for payer (Step 2)
  getUnpaidInvoices: async (
    payerType: TPayerType,
    payerId: string
  ): Promise<AxiosResponse<TUnpaidInvoicesResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/payment-collection/invoices/${payerType}/${payerId}`
    );
    return response;
  },

  // Get advance payment preview (Smart Top-Up)
  // Shows how an advance payment will be allocated to open invoices
  getAdvancePaymentPreview: async (
    payerType: TPayerType,
    payerId: string,
    amount: number
  ): Promise<AxiosResponse<TAdvancePaymentPreviewResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/payment-collection/preview/${payerType}/${payerId}`,
      { amount }
    );
    return response;
  },

  // Process payment (main wizard submission)
  processPayment: async (
    data: TPaymentCollectionInput
  ): Promise<AxiosResponse<TPaymentCollectionResponse>> => {
    const response = await accountApi.post(
      '/fahrschule/payment-collection/process',
      data
    );
    return response;
  },

  // Void a payment
  voidPayment: async (
    paymentId: string,
    reason: string
  ): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
    const response = await accountApi.post(
      `/fahrschule/payment-collection/${paymentId}/void`,
      {
        reason,
      }
    );
    return response;
  },

  // Get single payment record
  getPaymentRecord: async (
    paymentId: string
  ): Promise<AxiosResponse<TPaymentRecordResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/payment-collection/${paymentId}`
    );
    return response;
  },

  // List payment records with pagination
  listPaymentRecords: async (params?: {
    page?: number;
    pageSize?: number;
    studentId?: string;
    benefactorId?: string;
    status?: TPaymentRecordStatus;
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<TPaymentRecordsListResponse>> => {
    const response = await accountApi.get('/fahrschule/payment-collection', {
      params,
    });
    return response;
  },

  // Get receipt PDF URL for opening in new tab
  // This returns the full URL with auth token for direct browser access
  getReceiptPdfUrl: (paymentId: string): string => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    return `${baseUrl}/api/v1/fahrschule/payment-collection/${paymentId}/receipt-pdf`;
  },

  // Get receipt PDF as blob (for downloading/printing)
  getReceiptPdf: async (paymentId: string): Promise<Blob> => {
    const response = await httpClient.downloadFile(
      `/fahrschule/payment-collection/${paymentId}/receipt-pdf`
    );
    return response.data;
  },
};
