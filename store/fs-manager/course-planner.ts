import { create } from 'zustand';
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

export interface TrainingCourseStateType {
  courses: TTrainingCourse[];
  isCourseLoading: boolean;
  studentError: string | null;
  setCourseError: (error: string | null) => void;
  setIsCourseLoading: (isLoading: boolean) => void;
  setCourses: (courses: TTrainingCourse[]) => void;
  addCourse: (course: TTrainingCourse) => void;
  removeCourse: (id: string) => void;
  updateCourse: (course: TTrainingCourse) => void;
  getCourse: (id: string) => TTrainingCourse | undefined | null;
}

const useTrainingCourseStore = create<TrainingCourseStateType>((set) => ({
  courses: [],
  isCourseLoading: false,
  studentError: null,
  setCourseError: (error) => set({ studentError: error }),
  setIsCourseLoading: (isLoading) => set({ isCourseLoading: isLoading }),
  setCourses: (courses) => set({ courses }),
  addCourse: (course) =>
    set((state) => ({ courses: [...state.courses, course] })),
  removeCourse: (id) =>
    set((state) => ({
      courses: state.courses.filter((s) => s.id !== id),
    })),
  updateCourse: (course) =>
    set((state) => ({
      courses: state.courses.map((s) => (s.id === course.id ? course : s)),
    })),
  getCourse: (id) => {
    const state: TrainingCourseStateType = useTrainingCourseStore.getState();
    // Ensure courses is an array before calling find
    if (!Array.isArray(state.courses)) {
      console.error('Courses is not an array:', state.courses);
      return null;
    }
    return state.courses.find((s) => s.id === id);
  },
}));

export default useTrainingCourseStore;
