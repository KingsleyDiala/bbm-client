import { create } from 'zustand';
import type { TStudent } from './types';

export interface StudentStateType {
  students: TStudent[];
  selectedStudents: TStudent[];
  isStudentLoading: boolean;
  studentError: string | null;
  setStudentError: (error: string | null) => void;
  setIsStudentLoading: (isLoading: boolean) => void;
  setStudents: (students: TStudent[]) => void;
  setSelectedStudents: (students: TStudent[]) => void;
  addStudent: (student: TStudent) => void;
  removeStudent: (id: string) => void;
  updateStudent: (student: TStudent) => void;
  getStudent: (id: string) => TStudent | undefined;
}

const useStudentStore = create<StudentStateType>((set) => ({
  students: [],
  selectedStudents: [],
  isStudentLoading: false,
  studentError: null,
  setStudentError: (error) => set({ studentError: error }),
  setIsStudentLoading: (isLoading) => set({ isStudentLoading: isLoading }),
  setStudents: (students) => set({ students }),
  setSelectedStudents: (selectedStudents) => set({ selectedStudents }),
  addStudent: (student) =>
    set((state) => ({ students: [...state.students, student] })),
  removeStudent: (id) =>
    set((state) => ({
      students: state.students?.filter((s) => s.id !== id),
    })),
  updateStudent: (student) =>
    set((state) => ({
      students: state.students.map((s) => (s.id === student.id ? student : s)),
    })),
  getStudent: (id) => {
    const state: StudentStateType = useStudentStore.getState();
    return state.students?.find((s) => s.id === id);
  },
}));

export default useStudentStore;
