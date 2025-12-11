import { useQuery } from 'react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import toast from 'react-hot-toast';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import studentApi from '@/data/api/fs-manager/students-api';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';
import useInstructorStore from 'store/fs-manager/instructors';
import useStudentStore from 'store/fs-manager/students';
import useLessonTemplateStore from 'store/fs-manager/stammdaten/lesson-template-store';
import { QUERY_KEYS } from '@/config/query-config';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

export const useLessonData = (currentCourse: TTrainingCourse) => {
  const { t } = useCommonTranslation();
  const instructorStore = useInstructorStore();
  const studentsStore = useStudentStore();
  const templateStore = useLessonTemplateStore();

  // Query for fetching instructors data
  useQuery(QUERY_KEYS.INSTRUCTORS, instructorApi.getAll, {
    onSuccess: (data) => {
      instructorStore.setInstructor(data.data);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || t('toast.errors.loadInstructors');
      toast.error(message);
    },
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!instructorStore.instructors.length,
  });

  // Query for fetching students data
  useQuery(QUERY_KEYS.STUDENTS, studentApi.getAll, {
    onSuccess: (data) => {
      studentsStore.setStudents(data.data);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        t('toast.errors.fetchingError', { item: 'Schülerdaten' });
      toast.error(message);
    },
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!studentsStore.students.length,
  });

  // Query for fetching chapters
  const { data: chaptersData, isLoading: isLoadingChapters } = useQuery({
    queryKey: [QUERY_KEYS.CHAPTERS, ...currentCourse.classes.map((x) => x.id)],
    queryFn: () =>
      courseApi.getLessonChapters({
        class_id: currentCourse.classes.map((x) => x.id),
      }),
    enabled: !!currentCourse?.classes?.length,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnMount: true,
  });

  // Query for fetching lesson templates
  const { isLoading: isLoadingTemplates } = useQuery(
    QUERY_KEYS.LESSON_TEMPLATES,
    lessonTemplateApi.getAll,
    {
      onSuccess: (data) => {
        templateStore.setTemplates(data.data.data);
      },
      onError: () => {
        // Silently fail - templates are optional
      },
      refetchOnMount: 'always',
      staleTime: 0,
    }
  );

  const chapters = chaptersData?.data?.data || [];

  return {
    chapters,
    isLoadingChapters,
    instructors: instructorStore.instructors,
    students: studentsStore.students,
    templates: templateStore.templates,
    isLoadingTemplates,
  };
};
