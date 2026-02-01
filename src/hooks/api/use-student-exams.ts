import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

/**
 * Hook to fetch all exams for a student
 */
export const useStudentExams = (studentId: string | undefined) => {
  return useQuery<TStudentExam[], Error>({
    queryKey: [QUERY_KEYS.STUDENT_EXAMS, studentId],
    queryFn: async () => {
      if (!studentId) return [];
      const response = await studentExamsApi.getAll(studentId);
      return response.data;
    },
    enabled: !!studentId,
  });
};

/**
 * Hook to fetch a single exam
 */
export const useStudentExam = (
  studentId: string | undefined,
  examId: string | undefined
) => {
  return useQuery<TStudentExam, Error>({
    queryKey: [QUERY_KEYS.STUDENT_EXAMS, studentId, examId],
    queryFn: async () => {
      if (!studentId || !examId) throw new Error('Missing IDs');
      const response = await studentExamsApi.getOne(studentId, examId);
      return response.data;
    },
    enabled: !!studentId && !!examId,
  });
};

/**
 * Hook to fetch exam statistics for a student
 */
export const useStudentExamStats = (studentId: string | undefined) => {
  return useQuery<TExamStats, Error>({
    queryKey: [QUERY_KEYS.STUDENT_EXAM_STATS, studentId],
    queryFn: async () => {
      if (!studentId) throw new Error('Missing student ID');
      const response = await studentExamsApi.getStats(studentId);
      return response.data;
    },
    enabled: !!studentId,
  });
};

/**
 * Hook to validate student eligibility for an exam
 */
export const useStudentEligibility = (
  studentId: string | undefined,
  classId: string | undefined
) => {
  return useQuery<TStudentEligibility, Error>({
    queryKey: ['student-eligibility', studentId, classId],
    queryFn: async () => {
      if (!studentId || !classId) throw new Error('Missing IDs');
      const response = await studentExamsApi.validateEligibility(
        studentId,
        classId
      );
      return response.data;
    },
    enabled: !!studentId && !!classId,
  });
};

/**
 * Hook to create a new exam
 */
export const useCreateStudentExam = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TStudentExam,
    Error,
    { studentId: string; data: CreateStudentExamBody }
  >({
    mutationFn: async ({ studentId, data }) => {
      const response = await studentExamsApi.create(studentId, data);
      return response.data;
    },
    onSuccess: (_, { studentId }) => {
      toast.success(
        t('toast.success.createdSuccessfully', {
          item: t('studentEntries.exam'),
        })
      );
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAMS, studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAM_STATS, studentId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
    },
    onError: (error) => {
      showError(error.message || t('toast.errors.createFailed'), {
        title: t('error'),
      });
      console.error('Error creating exam:', error);
    },
  });
};

/**
 * Hook to update an exam / record result
 */
export const useUpdateStudentExam = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TStudentExam,
    Error,
    { studentId: string; examId: string; data: UpdateStudentExamBody }
  >({
    mutationFn: async ({ studentId, examId, data }) => {
      const response = await studentExamsApi.update(studentId, examId, data);
      return response.data;
    },
    onSuccess: (_, { studentId, examId }) => {
      toast.success(
        t('toast.success.updatedSuccessfully', {
          item: t('studentEntries.exam'),
        })
      );
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAMS, studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAMS, studentId, examId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAM_STATS, studentId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
    },
    onError: (error) => {
      showError(error.message || t('toast.errors.updateFailed'), {
        title: t('error'),
      });
      console.error('Error updating exam:', error);
    },
  });
};

/**
 * Hook to delete an exam
 */
export const useDeleteStudentExam = () => {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, { studentId: string; examId: string }>({
    mutationFn: async ({ studentId, examId }) => {
      await studentExamsApi.delete(studentId, examId);
    },
    onSuccess: (_, { studentId }) => {
      toast.success(t('toast.success.deleted'));
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAMS, studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_EXAM_STATS, studentId],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
    },
    onError: (error) => {
      showError(error.message || t('toast.errors.deleteFailed'), {
        title: t('error'),
      });
      console.error('Error deleting exam:', error);
    },
  });
};
