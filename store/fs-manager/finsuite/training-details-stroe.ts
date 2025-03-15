import { create } from 'zustand';
import type { TTrainingDetail } from '@/data/api/helper/fahrschule/finSuite/training-details';

export interface TrainingDetailStateType {
  trainingDetails: TTrainingDetail[];
  isLoading: boolean;
  error: string | null;
  setTrainingDetailError: (error: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setTrainingDetails: (trainingDetails: TTrainingDetail[]) => void;
  addTrainingDetail: (trainingDetail: TTrainingDetail) => void;
  removeTrainingDetail: (id: string) => void;
  updateTrainingDetail: (trainingDetail: TTrainingDetail) => void;
  getTrainingDetail: (id: string) => TTrainingDetail | undefined | null;
}

const useTrainingDetailsStore = create<TrainingDetailStateType>((set) => ({
  trainingDetails: [],
  isLoading: false,
  error: null,
  setTrainingDetailError: (error) => set({ error: error }),
  setIsLoading: (isLoading) => set({ isLoading: isLoading }),
  setTrainingDetails: (trainingDetails) => set({ trainingDetails }),
  addTrainingDetail: (trainingDetail) =>
    set((state) => ({
      trainingDetails: [...state.trainingDetails, trainingDetail],
    })),
  removeTrainingDetail: (id) =>
    set((state) => ({
      trainingDetails: state.trainingDetails.filter((s) => s.id !== id),
    })),
  updateTrainingDetail: (trainingDetail) =>
    set((state) => ({
      trainingDetails: state.trainingDetails.map((s) =>
        s.id === trainingDetail.id ? trainingDetail : s
      ),
    })),
  getTrainingDetail: (id) => {
    const state: TrainingDetailStateType = useTrainingDetailsStore.getState();
    return state.trainingDetails.find((s) => s.id === id);
  },
}));

export default useTrainingDetailsStore;
