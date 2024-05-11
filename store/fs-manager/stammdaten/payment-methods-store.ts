import { create } from 'zustand';
import { PaymentMethodModel } from '@/data/api/helper/fahrschule/payment-data';

interface PaymentMethodStoreState {
  paymentMethods: PaymentMethodModel[];
  isPaymentMethodLoading: boolean;
  paymentMethodError: string | null | unknown;
  setPaymentMethodError: (error: string | null | unknown) => void;
  setIsPaymentMethodLoading: (isLoading: boolean) => void;
  setPaymentMethods: (paymentMethods: PaymentMethodModel[]) => void;
  addPaymentMethod: (paymentMethodModel: PaymentMethodModel) => void;
  removePaymentMethod: (ids: string[]) => void;
  updatePaymentMethod: (paymentMethodModel: PaymentMethodModel) => void;
  getPaymentMethod: (id: string) => PaymentMethodModel | undefined | [];
}

const usePaymentMethodStore = create<PaymentMethodStoreState>((set) => ({
  paymentMethods: [],
  isPaymentMethodLoading: false,
  paymentMethodError: null,
  setPaymentMethodError: (error) => set({ paymentMethodError: error }),
  setIsPaymentMethodLoading: (isLoading) =>
    set({ isPaymentMethodLoading: isLoading }),
  setPaymentMethods: (paymentMethods) => set({ paymentMethods }),
  addPaymentMethod: (paymentMethodModel) => {
    set((state) => ({
      paymentMethods: [paymentMethodModel, ...state.paymentMethods],
    }));
  },
  // Remove array of paymentMethods id from the store
  removePaymentMethod: (ids: string[]) => {
    ids.forEach((id) => {
      set((state) => ({
        paymentMethods: state.paymentMethods.filter((s) => s.id !== id),
      }));
    });
  },
  updatePaymentMethod: (paymentMethodModel) =>
    set((state) => ({
      paymentMethods: state.paymentMethods.map((s) =>
        s.id === paymentMethodModel.id ? paymentMethodModel : s
      ),
    })),
  getPaymentMethod: (id) => {
    const state: PaymentMethodStoreState = usePaymentMethodStore.getState();
    return state.paymentMethods.find((s) => s.id === id);
  },
}));

export default usePaymentMethodStore;
