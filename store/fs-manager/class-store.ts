import { create } from 'zustand';
import { TClass } from '@/data/api/helper/fahrschule/class';

interface ClassStoreState {
  classes: TClass[];
  isClassLoading: boolean;
  classError: string | null | unknown;
  setClassError: (error: string | null | unknown) => void;
  setIsClassLoading: (isLoading: boolean) => void;
  setClasses: (classes: TClass[]) => void;
  addClass: (classModel: TClass) => void;
  removeClass: (ids: string[]) => void;
  updateClass: (classModel: TClass) => void;
  getClass: (id: string) => TClass | undefined | [];
}

const useClassStore = create<ClassStoreState>((set) => ({
  classes: [],
  isClassLoading: false,
  classError: null,
  setClassError: (error) => set({ classError: error }),
  setIsClassLoading: (isLoading) => set({ isClassLoading: isLoading }),
  setClasses: (classes) => set({ classes }),
  addClass: (classModel) => {
    set((state) => ({ classes: [classModel, ...state.classes] }));
  },
  // Remove array of classes id from the store
  removeClass: (ids: string[]) => {
    ids.forEach((id) => {
      set((state) => ({
        classes: state.classes.filter((s) => s.id !== id),
      }));
    });
  },
  updateClass: (classModel) =>
    set((state) => ({
      classes: state.classes.map((s) =>
        s.id === classModel.id ? classModel : s
      ),
    })),
  getClass: (id) => {
    const state: ClassStoreState = useClassStore.getState();
    return state.classes.find((s) => s.id === id);
  },
}));

export default useClassStore;
