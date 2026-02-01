/**
 * Instructor Availability Hooks
 *
 * Fetches availability counts for instructors to display
 * on instructor selection cards.
 */

import { useQuery, useQueries } from '@tanstack/react-query';
import { format, addDays } from 'date-fns';
import { ApiCore } from '@/utils/api-core';
import { bookingQueryKeys, InstructorAvailabilityCount } from '@/store/booking';

// ============================================================================
// Types
// ============================================================================

interface BackendDaySlots {
  date: string;
  slots: Array<{ time: string; available: boolean; reason?: string }>;
  is_blocked: boolean;
}

interface BackendAvailableSlotsResponse {
  success: boolean;
  instructor_id: string;
  data: BackendDaySlots[];
  settings: {
    slot_duration_mins: number;
    booking_window_days: number;
    min_notice_hours: number;
    auto_approve: boolean;
    request_expiry_hours: number;
  };
}

// ============================================================================
// API Helper
// ============================================================================

const api = ApiCore;

async function fetchAvailabilityCount(
  instructorId: string,
  days: number = 7
): Promise<{ count: number; nextAvailableDate?: string }> {
  const startDateStr = format(new Date(), 'yyyy-MM-dd');
  const endDateStr = format(addDays(new Date(), days - 1), 'yyyy-MM-dd');

  // ApiCore.get returns response.data directly, so result IS the data
  const data = (await api.get(
    `/fahrschule/instructors/${instructorId}/available-slots`,
    { start_date: startDateStr, end_date: endDateStr }
  )) as BackendAvailableSlotsResponse;
  let totalAvailable = 0;
  let nextAvailableDate: string | undefined;

  // Count available slots and find first available date
  if (data?.data) {
    for (const day of data.data) {
      if (!day.is_blocked && day.slots) {
        const availableSlots = day.slots.filter(
          (s: { time: string; available: boolean; reason?: string }) =>
            s.available
        );
        totalAvailable += availableSlots.length;

        // Track first available date
        if (!nextAvailableDate && availableSlots.length > 0) {
          nextAvailableDate = day.date;
        }
      }
    }
  }

  return {
    count: totalAvailable,
    nextAvailableDate,
  };
}

// ============================================================================
// Hooks
// ============================================================================

interface UseInstructorAvailabilityOptions {
  /** Enable/disable the query */
  enabled?: boolean;
  /** Number of days to check (default: 7) */
  days?: number;
  /** Stale time in ms (default: 60000 = 1 min) */
  staleTime?: number;
}

interface UseInstructorAvailabilityResult {
  /** Number of available slots */
  availableSlots: number;
  /** Date of next available slot */
  nextAvailableDate?: string;
  /** Whether data is loading */
  isLoading: boolean;
  /** Error if any */
  error: Error | null;
  /** Refetch the data */
  refetch: () => void;
}

/**
 * Get availability count for a single instructor
 *
 * @param instructorId - The instructor ID
 * @param options - Query options
 * @returns Availability count and next available date
 *
 * @example
 * ```tsx
 * const { availableSlots, isLoading } = useInstructorAvailability(instructorId);
 *
 * // Display: "12 Termine verfügbar"
 * ```
 */
export function useInstructorAvailability(
  instructorId: string | undefined,
  options: UseInstructorAvailabilityOptions = {}
): UseInstructorAvailabilityResult {
  const { enabled = true, days = 7, staleTime = 60000 } = options;

  const query = useQuery<{ count: number; nextAvailableDate?: string }>({
    queryKey: bookingQueryKeys.instructorAvailability(
      [instructorId || ''],
      days
    ),
    queryFn: async () => {
      if (!instructorId) {
        throw new Error('Instructor ID is required');
      }
      return fetchAvailabilityCount(instructorId, days);
    },
    enabled: enabled && !!instructorId,
    staleTime,
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on focus for counts
  });

  return {
    availableSlots: query.data?.count ?? 0,
    nextAvailableDate: query.data?.nextAvailableDate,
    isLoading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
  };
}

/**
 * Get availability counts for multiple instructors
 *
 * @param instructorIds - Array of instructor IDs
 * @param options - Query options
 * @returns Map of instructor ID to availability count
 *
 * @example
 * ```tsx
 * const counts = useInstructorAvailabilityCounts(instructorIds);
 *
 * // counts.get('instructor-1') => { count: 12, nextAvailableDate: '2024-01-15' }
 * ```
 */
export function useInstructorAvailabilityCounts(
  instructorIds: string[],
  options: UseInstructorAvailabilityOptions = {}
): {
  counts: Map<string, InstructorAvailabilityCount>;
  isLoading: boolean;
  isError: boolean;
} {
  const { enabled = true, days = 7, staleTime = 60000 } = options;

  const queries = useQueries({
    queries: instructorIds.map((instructorId) => ({
      queryKey: bookingQueryKeys.instructorAvailability([instructorId], days),
      queryFn: () => fetchAvailabilityCount(instructorId, days),
      enabled: enabled && !!instructorId,
      staleTime,
      gcTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    })),
  });

  // Build counts map
  const counts = new Map<string, InstructorAvailabilityCount>();
  queries.forEach((query, index) => {
    const instructorId = instructorIds[index];
    if (query.data) {
      counts.set(instructorId, {
        instructorId,
        availableSlots: query.data.count,
        nextAvailableDate: query.data.nextAvailableDate,
      });
    }
  });

  const isLoading = queries.some((q) => q.isLoading);
  const isError = queries.some((q) => q.isError);

  return {
    counts,
    isLoading,
    isError,
  };
}

/**
 * Hook to check if instructor has any availability in the next N days
 */
export function useHasInstructorAvailability(
  instructorId: string | undefined,
  days: number = 7
): boolean {
  const { availableSlots, isLoading } = useInstructorAvailability(
    instructorId,
    { days }
  );
  return !isLoading && availableSlots > 0;
}

export default useInstructorAvailability;
