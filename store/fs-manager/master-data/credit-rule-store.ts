import { create } from 'zustand';
import { TCreditRule } from '@/data/api/helper/fahrschule/credit-rule';

interface CreditRuleStoreState {
  creditRules: TCreditRule[];
  isCreditRuleLoading: boolean;
  creditRuleError: string | null | unknown;
  setCreditRuleError: (error: string | null | unknown) => void;
  setIsCreditRuleLoading: (isLoading: boolean) => void;
  setCreditRules: (creditRules: TCreditRule[]) => void;
  addCreditRule: (creditRule: TCreditRule) => void;
  removeCreditRule: (ids: string[]) => void;
  updateCreditRule: (creditRule: TCreditRule) => void;
  getCreditRule: (id: string) => TCreditRule | undefined;
}

const useCreditRuleStore = create<CreditRuleStoreState>((set, get) => ({
  creditRules: [],
  isCreditRuleLoading: false,
  creditRuleError: null,
  setCreditRuleError: (error) => set({ creditRuleError: error }),
  setIsCreditRuleLoading: (isLoading) =>
    set({ isCreditRuleLoading: isLoading }),
  setCreditRules: (creditRules) => set({ creditRules }),
  addCreditRule: (creditRule) => {
    set((state) => ({ creditRules: [creditRule, ...state.creditRules] }));
  },
  // Remove array of credit rule ids from the store
  removeCreditRule: (ids: string[]) => {
    ids.forEach((id) => {
      set((state) => ({
        creditRules: state.creditRules.filter((r) => r.id !== id),
      }));
    });
  },
  updateCreditRule: (creditRule) =>
    set((state) => ({
      creditRules: state.creditRules.map((r) =>
        r.id === creditRule.id ? creditRule : r
      ),
    })),
  getCreditRule: (id) => {
    const state = get();
    return state.creditRules.find((r) => r.id === id);
  },
}));

export default useCreditRuleStore;
