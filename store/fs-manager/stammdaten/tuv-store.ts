import { create } from 'zustand';
import { TuvModel } from '@/data/api/helper/fahrschule/tuv';

interface TuvStoreState {
  tuvs: TuvModel[];
  isTuvLoading: boolean;
  tuvError: string | null | unknown;
  setTuvError: (error: string | null | unknown) => void;
  setIsTuvLoading: (isLoading: boolean) => void;
  setTuvs: (tuvs: TuvModel[]) => void;
  addTuv: (tuv: TuvModel) => void;
  removeTuv: (ids: string[]) => void;
  updateTuv: (tuv: TuvModel) => void;
  getTuv: (id: string) => TuvModel | undefined | [];
}

const useTuvStore = create<TuvStoreState>((set) => ({
  tuvs: [],
  isTuvLoading: false,
  tuvError: null,
  setTuvError: (error) => set({ tuvError: error }),
  setIsTuvLoading: (isLoading) => set({ isTuvLoading: isLoading }),
  setTuvs: (tuvs) => set({ tuvs }),
  addTuv: (tuv) => {
    set((state) => ({ tuvs: [tuv, ...state.tuvs] }));
  },
  // Remove array of tuvs id from the store
  removeTuv: (ids: string[]) => {
    ids.forEach((id) => {
      set((state) => ({
        tuvs: state.tuvs.filter((s) => s.id !== id),
      }));
    });
  },
  updateTuv: (tuv) =>
    set((state) => ({
      tuvs: state.tuvs.map((s) => (s.id === tuv.id ? tuv : s)),
    })),
  getTuv: (id) => {
    const state: TuvStoreState = useTuvStore.getState();
    return state.tuvs.find((s) => s.id === id);
  },
}));

export default useTuvStore;
