import apiClient from '@/lib/api-client';

export interface CreateStripeRefundInput {
  paymentIntentId: string;
  amount?: number;
  reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
  destination: 'CARD' | 'BALANCE';
  notes?: string;
}

export interface StripeRefundResult {
  id: string;
  stripeRefundId: string;
  amount: number;
  status: string;
  type: string;
  destination: string;
}

export interface AppointmentPaymentStatus {
  isPaid: boolean;
  /** Internal UUID of the StripePaymentIntent record */
  id: string | null;
  /** Stripe payment intent ID (pi_xxx) */
  paymentIntentId: string | null;
  /** Payment amount in EUR */
  amount: number | null;
  /** ISO timestamp of when the payment succeeded */
  paidAt: string | null;
}

export const stripeRefundApi = {
  create: (data: CreateStripeRefundInput) =>
    apiClient.post<{ success: boolean; message: string; data: StripeRefundResult }>(
      '/stripe/refunds',
      data
    ),

  getForPaymentIntent: (paymentIntentId: string) =>
    apiClient.get<{ success: boolean; data: StripeRefundResult[] }>(
      `/stripe/payment-intents/${paymentIntentId}/refunds`
    ),

  getAppointmentPaymentStatus: (appointmentId: string) =>
    apiClient.get<{ success: boolean; data: AppointmentPaymentStatus }>(
      `/stripe/appointments/${appointmentId}/payment-status`
    ),
};
