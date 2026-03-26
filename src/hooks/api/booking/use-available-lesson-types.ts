/**
 * Available Lesson Types Hook
 *
 * Fetches available lesson types with prices already resolved from the student's price list.
 * Uses the same API endpoint as the mobile app.
 */

import { useQuery } from '@tanstack/react-query';
import { accountApi } from '@/utils/api-core';
import { bookingQueryKeys } from '@/store/booking';

// ============================================================================
// Types
// ============================================================================

/**
 * Lesson type with resolved price from student's price list
 */
export interface AvailableLessonType {
  /** Product/entry type ID */
  id: string;
  /** Localized name */
  name: string;
  /** Category: PRACTICE, SPECIAL_TRIP, THEORY, etc. */
  category: string;
  /** TrainingHoursType this lesson maps to (e.g. PRACTICAL, SPECIAL_HIGHWAY) */
  training_type?: string | null;
  /** Price per training unit (already resolved from student's price list) */
  price_per_unit: number;
}

interface AvailableLessonTypesResponse {
  success: boolean;
  data: AvailableLessonType[];
}

interface UseAvailableLessonTypesOptions {
  /** Enable/disable the query */
  enabled?: boolean;
}

interface UseAvailableLessonTypesResult {
  /** Available lesson types with prices */
  lessonTypes: AvailableLessonType[];
  /** Whether data is loading */
  isLoading: boolean;
  /** Whether data is being refetched */
  isFetching: boolean;
  /** Error if any */
  error: Error | null;
  /** Refetch the data */
  refetch: () => void;
}

// No frontend category filtering needed — backend returns only student-bookable types
// (one per TrainingHoursType, excluding THEORY/BASIC_DRIVING_TASK/EXAM_DRIVE)

// ============================================================================
// Hook
// ============================================================================

/**
 * Fetch available lesson types for a student with prices resolved from their price list
 *
 * This is the same approach used by the mobile app. The backend handles all the
 * price list matching logic and returns lesson types with prices already resolved.
 *
 * @param studentId - The student ID to fetch lesson types for
 * @param classId - Optional class ID to filter by
 * @param options - Query options
 * @returns Available lesson types with prices
 *
 * @example
 * ```tsx
 * const { lessonTypes, isLoading } = useAvailableLessonTypes(studentId, classId);
 *
 * // Each lesson type has price_per_unit already resolved
 * lessonTypes.map(lt => (
 *   <LessonTypeCard name={lt.name} price={lt.price_per_unit} />
 * ))
 * ```
 */
export function useAvailableLessonTypes(
  studentId: string | undefined,
  classId?: string,
  options: UseAvailableLessonTypesOptions = {}
): UseAvailableLessonTypesResult {
  const query = useQuery<AvailableLessonType[], Error>({
    queryKey: bookingQueryKeys.lessonTypes(studentId || '', classId),
    queryFn: async () => {
      if (!studentId) {
        return [];
      }

      // Use the lesson-types-for-student endpoint (for instructors/admins)
      const params: Record<string, string> = { student_id: studentId };
      if (classId) {
        params.class_id = classId;
      }

      const response = await accountApi.get(
        '/fahrschule/booking-requests/lesson-types-for-student',
        params
      );

      const responseData = response.data as AvailableLessonTypesResponse;
      const allLessonTypes: AvailableLessonType[] = responseData?.data || [];

      // Backend returns only student-bookable types — no frontend filtering needed
      return allLessonTypes;
    },
    enabled: options.enabled !== false && !!studentId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    lessonTypes: query.data || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error || null,
    refetch: query.refetch,
  };
}

/**
 * Group lesson types by category
 */
export function groupLessonTypesByCategory(
  lessonTypes: AvailableLessonType[]
): Record<string, AvailableLessonType[]> {
  return lessonTypes.reduce(
    (acc, lt) => {
      if (!acc[lt.category]) {
        acc[lt.category] = [];
      }
      acc[lt.category].push(lt);
      return acc;
    },
    {} as Record<string, AvailableLessonType[]>
  );
}

export default useAvailableLessonTypes;
