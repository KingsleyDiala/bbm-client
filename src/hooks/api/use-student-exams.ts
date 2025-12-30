import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import studentExamsApi from '@/data/api/fs-manager/student-exams-api';
import {
  TStudentExam,
  TExamStats,
  TStudentEligibility,
  CreateStudentExamBody,
  UpdateStudentExamBody,
} from '@/types/student-exam';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';

/**
 * Hook to fetch all exams for a student
 */
export const useStudentExams = (studentId: string | undefined) => {
  const { t } = useCommonTranslation();

  return useQuery<TStudentExam[], Error>(
    [QUERY_KEYS.STUDENT_EXAMS, studentId],
    async () => {
      if (!studentId) return [];
      const response = await studentExamsApi.getAll(studentId);
      return response.data;
    },
    {
      enabled: !!studentId,
      onError: (error) => {
        toast.error(
          error.message || t('toast.errors.fetchError', { item: 'exams' })
        );
        console.error('Error fetching student exams:', error);
      },
    }
  );
};

/**
 * Hook to fetch a single exam
 */
export const useStudentExam = (
  studentId: string | undefined,
  examId: string | undefined
) => {
  const { t } = useCommonTranslation();

  return useQuery<TStudentExam, Error>(
    [QUERY_KEYS.STUDENT_EXAMS, studentId, examId],
    async () => {
      if (!studentId || !examId) throw new Error('Missing IDs');
      const response = await studentExamsApi.getOne(studentId, examId);
      return response.data;
    },
    {
      enabled: !!studentId && !!examId,
      onError: (error) => {
        toast.error(
          error.message || t('toast.errors.fetchError', { item: 'exam' })
        );
        console.error('Error fetching exam:', error);
      },
    }
  );
};

/**
 * Hook to fetch exam statistics for a student
 */
export const useStudentExamStats = (studentId: string | undefined) => {
  const { t } = useCommonTranslation();

  return useQuery<TExamStats, Error>(
    [QUERY_KEYS.STUDENT_EXAM_STATS, studentId],
    async () => {
      if (!studentId) throw new Error('Missing student ID');
      const response = await studentExamsApi.getStats(studentId);
      return response.data;
    },
    {
      enabled: !!studentId,
      onError: (error) => {
        toast.error(
          error.message ||
            t('toast.errors.fetchError', { item: 'exam statistics' })
        );
        console.error('Error fetching exam stats:', error);
      },
    }
  );
};

/**
 * Hook to validate student eligibility for an exam
 */
export const useStudentEligibility = (
  studentId: string | undefined,
  classId: string | undefined
) => {
  return useQuery<TStudentEligibility, Error>(
    ['student-eligibility', studentId, classId],
    async () => {
      if (!studentId || !classId) throw new Error('Missing IDs');
      const response = await studentExamsApi.validateEligibility(
        studentId,
        classId
      );
      return response.data;
    },
    {
      enabled: !!studentId && !!classId,
      onError: (error) => {
        console.error('Error validating eligibility:', error);
      },
    }
  );
};

/**
 * Hook to create a new exam
 */
export const useCreateStudentExam = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<
    TStudentExam,
    Error,
    { studentId: string; data: CreateStudentExamBody }
  >(
    async ({ studentId, data }) => {
      const response = await studentExamsApi.create(studentId, data);
      return response.data;
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(
          t('toast.success.createdSuccessfully', {
            item: t('studentEntries.exam'),
          })
        );
        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT_EXAMS, studentId]);
        queryClient.invalidateQueries([
          QUERY_KEYS.STUDENT_EXAM_STATS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.createFailed'));
        console.error('Error creating exam:', error);
      },
    }
  );
};

/**
 * Hook to update an exam / record result
 */
export const useUpdateStudentExam = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<
    TStudentExam,
    Error,
    { studentId: string; examId: string; data: UpdateStudentExamBody }
  >(
    async ({ studentId, examId, data }) => {
      const response = await studentExamsApi.update(studentId, examId, data);
      return response.data;
    },
    {
      onSuccess: (_, { studentId, examId }) => {
        toast.success(
          t('toast.success.updatedSuccessfully', {
            item: t('studentEntries.exam'),
          })
        );
        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT_EXAMS, studentId]);
        queryClient.invalidateQueries([
          QUERY_KEYS.STUDENT_EXAMS,
          studentId,
          examId,
        ]);
        queryClient.invalidateQueries([
          QUERY_KEYS.STUDENT_EXAM_STATS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.updateFailed'));
        console.error('Error updating exam:', error);
      },
    }
  );
};

/**
 * Hook to delete an exam
 */
export const useDeleteStudentExam = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { studentId: string; examId: string }>(
    async ({ studentId, examId }) => {
      await studentExamsApi.delete(studentId, examId);
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(t('toast.success.deleted'));
        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT_EXAMS, studentId]);
        queryClient.invalidateQueries([
          QUERY_KEYS.STUDENT_EXAM_STATS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        toast.error(error.message || t('toast.errors.deleteFailed'));
        console.error('Error deleting exam:', error);
      },
    }
  );
};
