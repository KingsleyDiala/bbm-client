import { create } from 'zustand';
import type { Student } from './types';

export interface StudentStateType {
  students: Student[];
  isStudentLoading: boolean;
  studentError: string | null;
  setStudentError: (error: string | null) => void;
  setIsStudentLoading: (isLoading: boolean) => void;
  setStudents: (students: Student[]) => void;
  addStudent: (student: Student) => void;
  removeStudent: (id: string) => void;
  updateStudent: (student: Student) => void;
  getStudent: (id: string) => Student | undefined | [];
};

const useStudentStore = create<StudentStateType>((set) => ({
  students: [],
  isStudentLoading: false,
  studentError: null,
  setStudentError: (error) => set({ studentError: error }),
  setIsStudentLoading: (isLoading) => set({ isStudentLoading: isLoading }),
  setStudents: (students) => set({ students }),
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
