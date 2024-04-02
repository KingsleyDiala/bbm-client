import { create } from 'zustand';
import { StudentType } from './types';

export interface StudentStateType {
  students: StudentType[];
  isStudentLoading: boolean;
  studentError: string | null;
  setStudentError: (error: string | null) => void;
  setIsStudentLoading: (isLoading: boolean) => void;
  setStudents: (students: StudentType[]) => void;
  addStudent: (student: StudentType) => void;
  removeStudent: (student: StudentType) => void;
  updateStudent: (student: StudentType) => void;
  getStudent: (id: string) => StudentType | undefined | [];
}

const useStudentStore = create<StudentStateType>((set) => ({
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
      students: state.students?.filter((s) => s.id !== student.id),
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
