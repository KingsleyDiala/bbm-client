import { create } from 'zustand';
import type { TInstructor } from './types';

export interface InstructorStateType {
  instructors: TInstructor[];
  isInstructorLoading: boolean;
  instructorError: string | null;
  setInstructorError: (error: string | null) => void;
  setIsInstructorLoading: (isLoading: boolean) => void;
  setInstructor: (instructors: TInstructor[]) => void;
  addInstructor: (instructor: TInstructor) => void;
  removeInstructor: (id: string) => void;
  updateInstructor: (instructor: TInstructor) => void;
  getInstructor: (id: string) => TInstructor | undefined | [];
}

const useInstructorStore = create<InstructorStateType>((set) => ({
  instructors: [],
  isInstructorLoading: false,
  instructorError: null,
  setInstructorError: (error) => set({ instructorError: error }),
  setIsInstructorLoading: (isLoading) =>
    set({ isInstructorLoading: isLoading }),
  setInstructor: (instructors) => set({ instructors }),
  addInstructor: (instructor) =>
    set((state) => ({ instructors: [...state.instructors, instructor] })),
  removeInstructor: (id) =>
    set((state) => ({
      instructors: state.instructors?.filter((s) => s.id !== id),
    })),
  updateInstructor: (instructor) =>
    set((state) => ({
      instructors: state.instructors.map((s) =>
        s.id === instructor.id ? instructor : s
      ),
    })),
  getInstructor: (id) => {
    const state: InstructorStateType = useInstructorStore.getState();
    return state.instructors?.find((s) => s.id === id);
  },
}));

export default useInstructorStore;
