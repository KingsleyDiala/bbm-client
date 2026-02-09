'use client';

import { atom } from 'jotai';
import { atomWithReset, RESET } from 'jotai/utils';
import {
  TPayerType,
  TPayerInfo,
  TUnpaidInvoice,
  TPaymentMethodEntry,
  TCalculationData,
} from '@/data/api/helper/fahrschule/payment-collection-data';

// =============================================================================
// Types
// =============================================================================

export enum PaymentWizardStep {
  SELECT_PAYER = 1,
  SELECT_INVOICES = 2,
  PAYMENT_DETAILS = 3,
  CALCULATION_HELPER = 4, // Only shown for CASH payments
  CONFIRMATION = 5,
}

export interface PaymentWizardState {
  // Step tracking
  currentStep: PaymentWizardStep;
  completedSteps: PaymentWizardStep[];

  // Step 1: Payer Selection
  payerType: TPayerType | null;
  payerId: string | null;
  payerInfo: TPayerInfo | null;

  // Step 2: Invoice Selection
  selectedInvoiceIds: string[];
  selectedInvoices: TUnpaidInvoice[];
  isAdvancePayment: boolean;
  advancePaymentAmount: number;

  // Step 3: Payment Details
  applyCredit: boolean;
  creditToApply: number;
  paymentMethods: TPaymentMethodEntry[];
  appliedCoupon: {
    couponId: string;
    code: string;
    name: string;
    discountAmount: number;
    discountType: string;
    discountValue: number;
  } | null;

  // Step 4: Calculation Helper (Cash only)
  calculationData: TCalculationData | null;

  // Notes
  notes: string;

  // Processing state
  isProcessing: boolean;
  processResult: {
    paymentId: string;
    paymentNumber: string;
    receiptNumber?: string;
  } | null;
}

// =============================================================================
// Initial State
// =============================================================================

const initialState: PaymentWizardState = {
  currentStep: PaymentWizardStep.SELECT_PAYER,
  completedSteps: [],

  payerType: null,
  payerId: null,
  payerInfo: null,

  selectedInvoiceIds: [],
  selectedInvoices: [],
  isAdvancePayment: false,
  advancePaymentAmount: 0,

  applyCredit: true,
  creditToApply: 0,
  paymentMethods: [],
  appliedCoupon: null,

  calculationData: null,

  notes: '',

  isProcessing: false,
  processResult: null,
};

// =============================================================================
// Main Wizard Atom
// =============================================================================

export const paymentWizardAtom =
  atomWithReset<PaymentWizardState>(initialState);

// =============================================================================
// Derived Atoms
// =============================================================================

/**
 * Current step atom
 */
export const currentStepAtom = atom(
  (get) => get(paymentWizardAtom).currentStep
);

/**
 * Total amount due from selected invoices
 */
export const totalDueAtom = atom((get) => {
  const state = get(paymentWizardAtom);

  if (state.isAdvancePayment) {
    return Math.round(state.advancePaymentAmount * 100) / 100;
  }

  // Ensure numeric addition (balanceDue may come as string from API)
  // Round to avoid floating point precision issues
  const sum = state.selectedInvoices.reduce(
    (sum, inv) => sum + Number(inv.balanceDue),
    0
  );
  return Math.round(sum * 100) / 100;
});

/**
 * Total payment from all methods
 */
export const totalPaymentAtom = atom((get) => {
  const state = get(paymentWizardAtom);
  // Round to avoid floating point precision issues
  const sum = state.paymentMethods.reduce((sum, pm) => sum + pm.amount, 0);
  return Math.round(sum * 100) / 100;
});

/**
 * Effective credit to apply - capped at the amount actually due
 * This ensures we only apply as much credit as needed, not the full available balance
 */
export const effectiveCreditToApplyAtom = atom((get) => {
  const state = get(paymentWizardAtom);
  const totalDue = get(totalDueAtom);

  // If not applying credit or no credit available, return 0
  if (!state.applyCredit || !state.payerInfo?.availableCredit) {
    return 0;
  }

  const availableCredit = state.payerInfo.availableCredit;
  // Apply only what's needed: min(availableCredit, totalDue)
  // Round to avoid floating point precision issues
  return Math.round(Math.min(availableCredit, totalDue) * 100) / 100;
});

/**
 * Coupon discount amount (0 if no coupon applied)
 */
export const couponDiscountAtom = atom((get) => {
  const state = get(paymentWizardAtom);
  return state.appliedCoupon?.discountAmount ?? 0;
});

/**
 * Amount remaining to pay (after credit and coupon discount)
 */
export const amountToCollectAtom = atom((get) => {
  const totalDue = get(totalDueAtom);
  const effectiveCredit = get(effectiveCreditToApplyAtom);
  const couponDiscount = get(couponDiscountAtom);
  // Round to avoid floating point precision issues
  return (
    Math.round(Math.max(0, totalDue - effectiveCredit - couponDiscount) * 100) /
    100
  );
});

/**
 * Change due (for cash payments)
 */
export const changeDueAtom = atom((get) => {
  const state = get(paymentWizardAtom);
  const amountToCollect = get(amountToCollectAtom);

  if (!state.calculationData?.amountGiven) return 0;
  // Round to avoid floating point precision issues
  return (
    Math.round(
      Math.max(0, state.calculationData.amountGiven - amountToCollect) * 100
    ) / 100
  );
});

/**
 * Overpayment amount (if paying more than due via payment methods)
 * Note: Credit cannot cause overpayment since it's capped at totalDue
 * Overpayment only happens when payment methods exceed the remaining amount
 */
export const overpaymentAtom = atom((get) => {
  const amountToCollect = get(amountToCollectAtom);
  const totalPayment = get(totalPaymentAtom);

  // Overpayment = payment methods exceeding what's needed after credit
  // Round to avoid floating point precision issues
  return Math.round(Math.max(0, totalPayment - amountToCollect) * 100) / 100;
});

/**
 * Whether cash payment is included
 */
export const hasCashPaymentAtom = atom((get) => {
  const state = get(paymentWizardAtom);
  return state.paymentMethods.some((pm) => pm.method === 'CASH');
});

/**
 * Validation state for each step
 */
export const stepValidationAtom = atom((get) => {
  const state = get(paymentWizardAtom);
  const totalDue = get(totalDueAtom);
  const totalPayment = get(totalPaymentAtom);
  const amountToCollect = get(amountToCollectAtom);
  const effectiveCredit = get(effectiveCreditToApplyAtom);

  // For payment details: ensure payment methods cover the amount to collect
  // (amountToCollect already accounts for credit applied)
  const hasEnoughFunds = totalPayment >= amountToCollect;

  // Has valid invoice selection or advance payment
  const hasValidInvoiceSelection =
    state.selectedInvoiceIds.length > 0 ||
    (state.isAdvancePayment && state.advancePaymentAmount > 0);

  // Has payment method or credit to apply
  const hasPaymentSource =
    state.paymentMethods.length > 0 || effectiveCredit > 0;

  // For confirmation: all previous steps must be valid and payment complete
  const isPaymentComplete =
    hasValidInvoiceSelection &&
    hasEnoughFunds &&
    hasPaymentSource &&
    totalDue > 0;

  return {
    [PaymentWizardStep.SELECT_PAYER]:
      state.payerType !== null &&
      state.payerId !== null &&
      state.payerInfo !== null,

    [PaymentWizardStep.SELECT_INVOICES]: hasValidInvoiceSelection,

    [PaymentWizardStep.PAYMENT_DETAILS]: hasEnoughFunds && hasPaymentSource,

    [PaymentWizardStep.CALCULATION_HELPER]: true, // Optional step

    [PaymentWizardStep.CONFIRMATION]: isPaymentComplete, // All conditions must be met
  };
});

// =============================================================================
// Action Atoms (Write-only atoms for updating state)
// =============================================================================

/**
 * Set payer selection (Step 1)
 */
export const setPayerAtom = atom(
  null,
  (
    get,
    set,
    payload: { payerType: TPayerType; payerId: string; payerInfo: TPayerInfo }
  ) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      payerType: payload.payerType,
      payerId: payload.payerId,
      payerInfo: payload.payerInfo,
      // Auto-set credit to apply based on available credit
      creditToApply: current.applyCredit
        ? payload.payerInfo.availableCredit
        : 0,
    });
  }
);

/**
 * Set selected invoices (Step 2)
 */
export const setSelectedInvoicesAtom = atom(
  null,
  (get, set, payload: { invoiceIds: string[]; invoices: TUnpaidInvoice[] }) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      selectedInvoiceIds: payload.invoiceIds,
      selectedInvoices: payload.invoices,
      isAdvancePayment: false,
      advancePaymentAmount: 0,
    });
  }
);

/**
 * Set advance payment mode (Step 2 alternative)
 */
export const setAdvancePaymentAtom = atom(null, (get, set, amount: number) => {
  const current = get(paymentWizardAtom);
  set(paymentWizardAtom, {
    ...current,
    selectedInvoiceIds: [],
    selectedInvoices: [],
    isAdvancePayment: true,
    advancePaymentAmount: amount,
  });
});

/**
 * Set payment methods (Step 3)
 */
export const setPaymentMethodsAtom = atom(
  null,
  (get, set, methods: TPaymentMethodEntry[]) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      paymentMethods: methods,
    });
  }
);

/**
 * Add a payment method
 */
export const addPaymentMethodAtom = atom(
  null,
  (get, set, method: TPaymentMethodEntry) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      paymentMethods: [...current.paymentMethods, method],
    });
  }
);

/**
 * Remove a payment method by index
 */
export const removePaymentMethodAtom = atom(null, (get, set, index: number) => {
  const current = get(paymentWizardAtom);
  set(paymentWizardAtom, {
    ...current,
    paymentMethods: current.paymentMethods.filter((_, i) => i !== index),
  });
});

/**
 * Update a payment method amount
 */
export const updatePaymentMethodAmountAtom = atom(
  null,
  (get, set, payload: { index: number; amount: number }) => {
    const current = get(paymentWizardAtom);
    const newMethods = [...current.paymentMethods];
    newMethods[payload.index] = {
      ...newMethods[payload.index],
      amount: payload.amount,
    };
    set(paymentWizardAtom, {
      ...current,
      paymentMethods: newMethods,
    });
  }
);

/**
 * Toggle apply credit
 */
export const toggleApplyCreditAtom = atom(null, (get, set) => {
  const current = get(paymentWizardAtom);
  const newApplyCredit = !current.applyCredit;
  set(paymentWizardAtom, {
    ...current,
    applyCredit: newApplyCredit,
    creditToApply: newApplyCredit ? current.payerInfo?.availableCredit ?? 0 : 0,
  });
});

/**
 * Apply a coupon (Step 3)
 */
export const applyCouponAtom = atom(
  null,
  (
    get,
    set,
    coupon: {
      couponId: string;
      code: string;
      name: string;
      discountAmount: number;
      discountType: string;
      discountValue: number;
    }
  ) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      appliedCoupon: coupon,
    });
  }
);

/**
 * Remove applied coupon (Step 3)
 */
export const removeCouponAtom = atom(null, (get, set) => {
  const current = get(paymentWizardAtom);
  set(paymentWizardAtom, {
    ...current,
    appliedCoupon: null,
  });
});

/**
 * Set calculation data (Step 4)
 */
export const setCalculationDataAtom = atom(
  null,
  (get, set, data: TCalculationData | null) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      calculationData: data,
    });
  }
);

/**
 * Set notes
 */
export const setNotesAtom = atom(null, (get, set, notes: string) => {
  const current = get(paymentWizardAtom);
  set(paymentWizardAtom, {
    ...current,
    notes,
  });
});

/**
 * Navigate to a step
 */
export const goToStepAtom = atom(null, (get, set, step: PaymentWizardStep) => {
  const current = get(paymentWizardAtom);
  set(paymentWizardAtom, {
    ...current,
    currentStep: step,
  });
});

/**
 * Go to next step
 */
export const nextStepAtom = atom(null, (get, set) => {
  const current = get(paymentWizardAtom);
  const hasCash = get(hasCashPaymentAtom);

  let nextStep = current.currentStep + 1;

  // Skip calculation helper if no cash payment
  if (nextStep === PaymentWizardStep.CALCULATION_HELPER && !hasCash) {
    nextStep = PaymentWizardStep.CONFIRMATION;
  }

  if (nextStep <= PaymentWizardStep.CONFIRMATION) {
    const newCompletedSteps = current.completedSteps.includes(
      current.currentStep
    )
      ? current.completedSteps
      : [...current.completedSteps, current.currentStep];

    set(paymentWizardAtom, {
      ...current,
      currentStep: nextStep as PaymentWizardStep,
      completedSteps: newCompletedSteps,
    });
  }
});

/**
 * Go to previous step
 */
export const prevStepAtom = atom(null, (get, set) => {
  const current = get(paymentWizardAtom);
  const hasCash = get(hasCashPaymentAtom);

  let prevStep = current.currentStep - 1;

  // Skip calculation helper if no cash payment
  if (prevStep === PaymentWizardStep.CALCULATION_HELPER && !hasCash) {
    prevStep = PaymentWizardStep.PAYMENT_DETAILS;
  }

  if (prevStep >= PaymentWizardStep.SELECT_PAYER) {
    set(paymentWizardAtom, {
      ...current,
      currentStep: prevStep as PaymentWizardStep,
    });
  }
});

/**
 * Set processing state
 */
export const setProcessingAtom = atom(
  null,
  (get, set, isProcessing: boolean) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      isProcessing,
    });
  }
);

/**
 * Set process result
 */
export const setProcessResultAtom = atom(
  null,
  (
    get,
    set,
    result: {
      paymentId: string;
      paymentNumber: string;
      receiptNumber?: string;
    } | null
  ) => {
    const current = get(paymentWizardAtom);
    set(paymentWizardAtom, {
      ...current,
      processResult: result,
    });
  }
);

/**
 * Reset wizard to initial state
 */
export const resetWizardAtom = atom(null, (_get, set) => {
  set(paymentWizardAtom, RESET);
});

/**
 * Initialize wizard with pre-set payer (for opening from student/benefactor detail page)
 * This skips Step 1 and starts at Step 2 (Select Invoices)
 */
export const initializeWithPayerAtom = atom(
  null,
  (
    _get,
    set,
    payload: {
      payerType: TPayerType;
      payerId: string;
      payerInfo: TPayerInfo;
    }
  ) => {
    set(paymentWizardAtom, {
      ...initialState,
      currentStep: PaymentWizardStep.SELECT_INVOICES, // Skip to step 2
      completedSteps: [PaymentWizardStep.SELECT_PAYER], // Mark step 1 as completed
      payerType: payload.payerType,
      payerId: payload.payerId,
      payerInfo: payload.payerInfo,
      creditToApply:
        payload.payerInfo.availableCredit > 0
          ? payload.payerInfo.availableCredit
          : 0,
    });
  }
);
