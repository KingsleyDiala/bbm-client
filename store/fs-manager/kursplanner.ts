import { create } from 'zustand';
import type { TrainingCourseModel } from '@/data/fahrschule/course-data';

export interface TrainingCourseStateType {
  courses: TrainingCourseModel[];
  isCourseLoading: boolean;
  studentError: string | null;
  setCourseError: (error: string | null) => void;
  setIsCourseLoading: (isLoading: boolean) => void;
  setCourses: (courses: TrainingCourseModel[]) => void;
  addCourse: (course: TrainingCourseModel) => void;
  removeCourse: (course: TrainingCourseModel) => void;
  updateCourse: (course: TrainingCourseModel) => void;
  getCourse: (id: string) => TrainingCourseModel | undefined | null;
};

const useTrainingCourseStore = create<TrainingCourseStateType>((set) => ({
  courses: [],
  isCourseLoading: false,
  studentError: null,
  setCourseError: (error) => set({ studentError: error }),
  setIsCourseLoading: (isLoading) => set({ isCourseLoading: isLoading }),
  setCourses: (courses) => set({ courses }),
  addCourse: (course) =>
    set((state) => ({ courses: [...state.courses, course] })),
  removeCourse: (course) =>
    set((state) => ({
      courses: state.courses.filter((s) => s.id !== course.id),
    })),
  updateCourse: (course) =>
    set((state) => ({
      courses: state.courses.map((s) => (s.id === course.id ? course : s)),
    })),
  getCourse: (id) => {
    const state: TrainingCourseStateType = useTrainingCourseStore.getState();
    return state.courses.find((s) => s.id === id);
  },
}));

export default useTrainingCourseStore;
