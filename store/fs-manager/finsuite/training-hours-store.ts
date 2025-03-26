import { create } from 'zustand';
import type { TTrainingHour } from '@/data/api/helper/fahrschule/finSuite/training-hours';

export interface TrainingHourStateType {
  trainingHours: TTrainingHour[];
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setTrainingHours: (trainingHours: TTrainingHour[]) => void;
  addTrainingHour: (trainingHour: TTrainingHour) => void;
  removeTrainingHour: (id: string) => void;
  updateTrainingHour: (trainingHour: TTrainingHour) => void;
  getTrainingHour: (id: string) => TTrainingHour | undefined;
}

const useTrainingHoursStore = create<TrainingHourStateType>((set) => ({
  trainingHours: [],
  isLoading: false,
  error: null,
  setError: (error) => set({ error: error }),
  setIsLoading: (isLoading) => set({ isLoading: isLoading }),
  setTrainingHours: (trainingHours) => set({ trainingHours }),
  addTrainingHour: (trainingHour) =>
    set((state) => ({
      trainingHours: [...state.trainingHours, trainingHour],
    })),
  removeTrainingHour: (id) =>
    set((state) => ({
      trainingHours: state.trainingHours.filter((s) => s.id !== id),
    })),
  updateTrainingHour: (trainingHour) =>
    set((state) => ({
      trainingHours: state.trainingHours.map((s) =>
        s.id === trainingHour.id ? trainingHour : s
      ),
    })),
  getTrainingHour: (id) => {
    const state: TrainingHourStateType = useTrainingHoursStore.getState();
    return state.trainingHours.find((s) => s.id === id);
  },
}));

export default useTrainingHoursStore;
