import { create } from 'zustand';
import type { Benefactor } from '@/data/api/helper/fahrschule/benefactor';

export interface BenefactorStateType {
  benefactors: Benefactor[];
  isBenefactorLoading: boolean;
  benefactorError: string | null;
  setBenefactorError: (error: string | null) => void;
  setIsBenefactorLoading: (isLoading: boolean) => void;
  setBenefactors: (benefactors: Benefactor[]) => void;
  addBenefactor: (benefactor: Benefactor) => void;
  removeBenefactor: (id: string) => void;
  updateBenefactor: (benefactor: Benefactor) => void;
  getBenefactor: (id: string) => Benefactor | undefined | null;
}

const useBenefactorStore = create<BenefactorStateType>((set) => ({
  benefactors: [],
  isBenefactorLoading: false,
  benefactorError: null,
  setBenefactorError: (error) => set({ benefactorError: error }),
  setIsBenefactorLoading: (isLoading) =>
    set({ isBenefactorLoading: isLoading }),
  setBenefactors: (benefactors) => set({ benefactors }),
  addBenefactor: (benefactor) =>
    set((state) => ({ benefactors: [...state.benefactors, benefactor] })),
  removeBenefactor: (id) =>
    set((state) => ({
      benefactors: state.benefactors.filter((s) => s.id !== id),
    })),
  updateBenefactor: (benefactor) =>
    set((state) => ({
      benefactors: state.benefactors.map((s) =>
        s.id === benefactor.id ? benefactor : s
      ),
    })),
  getBenefactor: (id) => {
    const state: BenefactorStateType = useBenefactorStore.getState();
    return state.benefactors.find((s) => s.id === id);
  },
}));

export default useBenefactorStore;
