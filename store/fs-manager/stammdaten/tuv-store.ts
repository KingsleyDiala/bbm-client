import { create } from 'zustand';
import { TTuv } from '@/data/api/helper/fahrschule/tuv';

interface TuvStoreState {
  tuvs: TTuv[];
  isTuvLoading: boolean;
  tuvError: string | null | unknown;
  setTuvError: (error: string | null | unknown) => void;
  setIsTuvLoading: (isLoading: boolean) => void;
  setTuvs: (tuvs: TTuv[]) => void;
  addTuv: (tuv: TTuv) => void;
  removeTuv: (ids: string[]) => void;
  updateTuv: (tuv: TTuv) => void;
  getTuv: (id: string) => TTuv | undefined | [];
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
