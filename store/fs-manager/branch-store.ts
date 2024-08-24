import { create } from 'zustand';
import { TBranch } from '@/data/api/helper/fahrschule/branch';

interface BranchStoreState {
  branches: TBranch[];
  isBranchLoading: boolean;
  branchError: string | null | unknown;
  setBranchError: (error: string | null | unknown) => void;
  setIsBranchLoading: (isLoading: boolean) => void;
  setBranches: (branches: TBranch[]) => void;
  addBranch: (branch: TBranch) => void;
  removeBranch: (ids: string[]) => void;
  updateBranch: (branch: TBranch) => void;
  getBranch: (id: string) => TBranch | undefined | [];
}

const useBranchStore = create<BranchStoreState>((set) => ({
  branches: [],
  isBranchLoading: false,
  branchError: null,
  setBranchError: (error) => set({ branchError: error }),
  setIsBranchLoading: (isLoading) => set({ isBranchLoading: isLoading }),
  setBranches: (branches) => set({ branches }),
  addBranch: (branch) => {
    set((state) => ({ branches: [branch, ...state.branches] }));
  },
  // Remove array of branches id from the store
  removeBranch: (ids: string[]) => {
    ids.forEach((id) => {
      set((state) => ({
        branches: state.branches.filter((s) => s.id !== id),
      }));
    });
  },
  updateBranch: (branch) =>
    set((state) => ({
      branches: state.branches.map((s) => (s.id === branch.id ? branch : s)),
    })),
  getBranch: (id) => {
    const state: BranchStoreState = useBranchStore.getState();
    return state.branches.find((s) => s.id === id);
  },
}));

export default useBranchStore;
