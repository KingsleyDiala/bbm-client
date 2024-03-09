import { create } from 'zustand';

export interface DrivingInstructorStateType {
  instructors: string[];
  getInstructor: (id: string) => string | undefined;
  setInstructors: (instructors: string[]) => void;
  addInstructor: (instructor: string) => void;
  removeInstructor: (instructor: string) => void;
  updateInstructor: (instructor: string) => void;
}

const useDrivingInstructorStore = create<DrivingInstructorStateType>((set) => ({
  instructors: [],
  getInstructor: (id) => {
    const state: DrivingInstructorStateType = useDrivingInstructorStore.getState();
    return state.instructors.find((i) => i === id);
  },
  setInstructors: (instructors) => set({ instructors }),
  addInstructor: (instructor) =>
    set((state) => ({ instructors: [...state.instructors, instructor] })),
  removeInstructor: (instructor) =>
    set((state) => ({
      instructors: state.instructors.filter((i) => i !== instructor),
    })),
  updateInstructor: (instructor) =>
    set((state) => ({
      instructors: state.instructors.map((i) =>
        i === instructor ? instructor : i
      ),
    })),
}));

export default useDrivingInstructorStore;
