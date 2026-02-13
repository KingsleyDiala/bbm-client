import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import studentApi from '@/data/api/fs-manager/students-api';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';
import useInstructorStore from 'store/fs-manager/instructors';
import useStudentStore from 'store/fs-manager/students';
import useLessonTemplateStore from 'store/fs-manager/master-data/lesson-template-store';
import { QUERY_KEYS } from '@/config/query-config';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

export const useLessonData = (currentCourse: TTrainingCourse) => {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const instructorStore = useInstructorStore();
  const studentsStore = useStudentStore();
  const templateStore = useLessonTemplateStore();

  // Query for fetching instructors data
  const instructorsQuery = useQuery({
    queryKey: [QUERY_KEYS.INSTRUCTORS],
    queryFn: instructorApi.getAll,
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!instructorStore.instructors.length,
  });

  // Handle instructors success (v5 pattern)
  useEffect(() => {
    if (instructorsQuery.data) {
      instructorStore.setInstructor(instructorsQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instructorsQuery.data]);

  // Handle instructors error (v5 pattern)
  useEffect(() => {
    if (instructorsQuery.error) {
      const error = instructorsQuery.error as { response?: { data?: { message?: string } } };
      const message =
        error?.response?.data?.message || t('toast.errors.loadInstructors');
      showError(message, { title: t('error') });
    }
  }, [instructorsQuery.error, t, showError]);

  // Query for fetching students data
  const studentsQuery = useQuery({
    queryKey: [QUERY_KEYS.STUDENTS],
    queryFn: studentApi.getAll,
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !!!studentsStore.students.length,
  });

  // Handle students success (v5 pattern)
  useEffect(() => {
    if (studentsQuery.data) {
      studentsStore.setStudents(studentsQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentsQuery.data]);

  // Handle students error (v5 pattern)
  useEffect(() => {
    if (studentsQuery.error) {
      const error = studentsQuery.error as { response?: { data?: { message?: string } } };
      const message =
        error?.response?.data?.message ||
        t('toast.errors.fetchingError', { item: 'Schülerdaten' });
      showError(message, { title: t('error') });
    }
  }, [studentsQuery.error, t, showError]);

  // Query for fetching chapters
  const { data: chaptersData, isLoading: isLoadingChapters } = useQuery({
    queryKey: [QUERY_KEYS.CHAPTERS, ...currentCourse.classes.map((x) => x.id)],
    queryFn: () =>
      courseApi.getLessonChapters({
        class_id: currentCourse.classes.map((x) => x.id),
      }),
    enabled: !!currentCourse?.classes?.length,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnMount: true,
  });

  // Query for fetching lesson templates
  const templatesQuery = useQuery({
    queryKey: [QUERY_KEYS.LESSON_TEMPLATES],
    queryFn: lessonTemplateApi.getAll,
    refetchOnMount: 'always' as const,
    staleTime: 0,
  });

  // Handle templates success (v5 pattern)
  useEffect(() => {
    if (templatesQuery.data) {
      templateStore.setTemplates(templatesQuery.data.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templatesQuery.data]);

  const chapters = chaptersData?.data?.data || [];

  return {
    chapters,
    isLoadingChapters,
    instructors: instructorStore.instructors,
    students: studentsStore.students,
    templates: templateStore.templates,
    isLoadingTemplates: templatesQuery.isLoading,
  };
};
