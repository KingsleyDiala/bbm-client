import { create } from 'zustand';
import { TStudent } from './types';

export interface FsManagerStateType {
  students: TStudent[];
  isStudentLoading: boolean;
  studentError: string | null;
  setStudentError: (error: string | null) => void;
  setIsStudentLoading: (isLoading: boolean) => void;
  setStudents: (students: TStudent[]) => void;
  addStudent: (student: TStudent) => void;
  removeStudent: (student: TStudent) => void;
  updateStudent: (student: TStudent) => void;
  getStudent: (id: string) => TStudent | undefined | [];
  instructors: string[];
  getInstructor: (id: string) => string | undefined;
  setInstructors: (instructors: string[]) => void;
  addInstructor: (instructor: string) => void;
  removeInstructor: (instructor: string) => void;
  updateInstructor: (instructor: string) => void;
};

const useFsManagerStore = create<FsManagerStateType>((set) => ({
  students: [],
  isStudentLoading: false,
  studentError: null,
  setStudentError: (error) => set({ studentError: error }),
  setIsStudentLoading: (isLoading) => set({ isStudentLoading: isLoading }),
  setStudents: (students) => set({ students }),
  addStudent: (student) =>
    set((state) => ({ students: [...state.students, student] })),
  removeStudent: (student) =>
    set((state) => ({
      students: state.students.filter((s) => s.id !== student.id),
    })),
  updateStudent: (student) =>
    set((state) => ({
      students: state.students.map((s) => (s.id === student.id ? student : s)),
    })),
  getStudent: (id) => {
    const state: FsManagerStateType = useFsManagerStore.getState();
    return state.students.find((s) => s.id === id);
  },
  instructors: [],
  getInstructor: (id) => {
    const state: FsManagerStateType = useFsManagerStore.getState();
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

export default useFsManagerStore;