import { create } from 'zustand';
import { TLessonTemplate } from '@/data/api/helper/fahrschule/lesson-template';

interface LessonTemplateStoreState {
  templates: TLessonTemplate[];
  isTemplateLoading: boolean;
  templateError: string | null | unknown;
  setTemplateError: (error: string | null | unknown) => void;
  setIsTemplateLoading: (isLoading: boolean) => void;
  setTemplates: (templates: TLessonTemplate[]) => void;
  addTemplate: (template: TLessonTemplate) => void;
  removeTemplate: (id: string) => void;
  updateTemplate: (template: TLessonTemplate) => void;
  getTemplate: (id: string) => TLessonTemplate | undefined;
}

const useLessonTemplateStore = create<LessonTemplateStoreState>((set) => ({
  templates: [],
  isTemplateLoading: false,
  templateError: null,
  setTemplateError: (error) => set({ templateError: error }),
  setIsTemplateLoading: (isLoading) => set({ isTemplateLoading: isLoading }),
  setTemplates: (templates) => set({ templates }),
  addTemplate: (template) => {
    set((state) => ({ templates: [template, ...state.templates] }));
  },
  removeTemplate: (id: string) => {
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    }));
  },
  updateTemplate: (template) =>
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === template.id ? template : t
      ),
    })),
  getTemplate: (id) => {
    const state: LessonTemplateStoreState = useLessonTemplateStore.getState();
    return state.templates.find((t) => t.id === id);
  },
}));

export default useLessonTemplateStore;
