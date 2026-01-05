/**
 * Available Slots Hook
 *
 * Fetches available time slots for an instructor within a date range.
 * Returns slot data structured for the booking wizard.
 */

import { useQuery, useQueryClient } from 'react-query';
import { format, addDays, parseISO, isToday, isTomorrow } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import { ApiCore } from '@/utils/api-core';
import {
  bookingQueryKeys,
  GetAvailableSlotsParams,
  AvailableDay,
  TimeSlot,
  SlotBlockReason,
  DayBlockReason,
} from '@/store/booking';

// ============================================================================
// Types from Backend
// ============================================================================

interface BackendTimeSlot {
  time: string; // HH:mm format
  available: boolean;
  reason?: 'booked' | 'blocked' | 'pending_request' | 'past';
}

interface BackendDaySlots {
  date: string; // YYYY-MM-DD format
  slots: BackendTimeSlot[];
  is_blocked: boolean;
  block_reason?: string;
  block_reason_text?: string;
  has_additions: boolean;
  lesson_type_restriction?: {
    type: string;
    allowed_lesson_types: string[];
    blocked_lesson_types: string[];
  };
}

interface BackendSettings {
  slot_duration_mins: number;
  booking_window_days: number;
  min_notice_hours: number;
  auto_approve: boolean;
  request_expiry_hours: number;
}

interface BackendAvailableSlotsResponse {
  success: boolean;
  instructor_id: string;
  data: BackendDaySlots[];
  settings: BackendSettings;
}

// ============================================================================
// API Helper
// ============================================================================

const api = ApiCore;

async function fetchAvailableSlots(
  instructorId: string,
  startDate: string,
  endDate: string
): Promise<BackendAvailableSlotsResponse> {
  // api.get (httpClient.get) already has baseURL configured via apiClient
  // Browser uses /api/proxy, server uses NEXT_PUBLIC_API_URL - just use the path
  const response = await api.get(
    `/fahrschule/instructors/${instructorId}/available-slots`,
    { start_date: startDate, end_date: endDate }
  );
  return response;
}

// ============================================================================
// Transformers
// ============================================================================

/**
 * Map backend slot reason to frontend SlotBlockReason
 */
function mapSlotReason(
  backendReason?: string
): SlotBlockReason | undefined {
  if (!backendReason) return undefined;

  const reasonMap: Record<string, SlotBlockReason> = {
    booked: 'already_booked',
    blocked: 'instructor_unavailable',
    pending_request: 'conflict',
    past: 'past',
  };

  return reasonMap[backendReason] || 'instructor_unavailable';
}

/**
 * Map backend block reason to frontend DayBlockReason
 */
function mapDayBlockReason(
  backendReason?: string
): DayBlockReason | undefined {
  if (!backendReason) return undefined;

  const reasonMap: Record<string, DayBlockReason> = {
    VACATION: 'vacation',
    SICK: 'sick_leave',
    TRAINING: 'training',
    HOLIDAY: 'holiday',
    OTHER: 'no_availability',
    VEHICLE_UNAVAILABLE: 'no_availability',
    THEORY_ONLY: 'no_availability',
    LATE_START: 'no_availability',
    EARLY_FINISH: 'no_availability',
    LUNCH_BREAK: 'no_availability',
    APPOINTMENT: 'no_availability',
    BREAK: 'no_availability',
  };

  return reasonMap[backendReason] || 'no_availability';
}

/**
 * Generate a label for a date (Today, Tomorrow, or formatted date)
 */
function getDayLabel(dateStr: string, locale: string): string {
  const date = parseISO(dateStr);
  const localeObj = locale === 'de' ? de : enUS;

  if (isToday(date)) {
    return locale === 'de' ? 'Heute' : 'Today';
  }
  if (isTomorrow(date)) {
    return locale === 'de' ? 'Morgen' : 'Tomorrow';
  }

  // Format as "Mo 15" or "Mon 15"
  return format(date, 'EEE d', { locale: localeObj });
}

/**
 * Transform backend slot to frontend TimeSlot
 */
function transformSlot(backendSlot: BackendTimeSlot, dateStr: string): TimeSlot {
  // Calculate end time (assuming 15-minute slots)
  const [hours, minutes] = backendSlot.time.split(':').map(Number);
  const endMinutes = minutes + 15;
  const endHours = hours + Math.floor(endMinutes / 60);
  const endTime = `${String(endHours).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

  return {
    id: `${dateStr}-${backendSlot.time}`,
    startTime: backendSlot.time,
    endTime,
    durationMins: 15,
    isAvailable: backendSlot.available,
    blockedReason: mapSlotReason(backendSlot.reason),
  };
}

/**
 * Transform backend day to frontend AvailableDay
 */
function transformDay(
  backendDay: BackendDaySlots,
  locale: string
): AvailableDay {
  const slots = backendDay.slots.map(slot =>
    transformSlot(slot, backendDay.date)
  );
  const availableSlots = slots.filter(s => s.isAvailable);

  return {
    date: backendDay.date,
    label: getDayLabel(backendDay.date, locale),
    hasAvailability: !backendDay.is_blocked && availableSlots.length > 0,
    availableSlotCount: availableSlots.length,
    blockedReason: backendDay.is_blocked
      ? mapDayBlockReason(backendDay.block_reason)
      : undefined,
    slots,
  };
}

// ============================================================================
// Hook
// ============================================================================

interface UseAvailableSlotsOptions {
  /** Enable/disable the query */
  enabled?: boolean;
  /** Number of days to fetch (default: 14) */
  days?: number;
  /** Start date (default: today) */
  startDate?: Date;
  /** Refetch interval in ms (default: 30000 = 30s) */
  refetchInterval?: number | false;
}

interface UseAvailableSlotsResult {
  /** Array of available days with their slots */
  days: AvailableDay[];
  /** Instructor booking settings */
  settings: BackendSettings | null;
  /** Whether data is loading */
  isLoading: boolean;
  /** Whether initial load is happening */
  isInitialLoading: boolean;
  /** Whether a background refetch is happening */
  isRefetching: boolean;
  /** Error if any */
  error: Error | null;
  /** Whether there's an error */
  isError: boolean;
  /** Refetch the data */
  refetch: () => void;
  /** Get slots for a specific date */
  getSlotsForDate: (date: string) => TimeSlot[];
  /** Get day info for a specific date */
  getDayInfo: (date: string) => AvailableDay | undefined;
  /** Total available slots across all days */
  totalAvailableSlots: number;
}

/**
 * Fetch available slots for an instructor
 *
 * @param instructorId - The instructor ID
 * @param options - Query options
 * @returns Available slots data and utilities
 *
 * @example
 * ```tsx
 * const { days, getSlotsForDate, isLoading } = useAvailableSlots(instructorId);
 *
 * // Get slots for a specific date
 * const todaySlots = getSlotsForDate('2024-01-15');
 * ```
 */
export function useAvailableSlots(
  instructorId: string | undefined,
  options: UseAvailableSlotsOptions = {}
): UseAvailableSlotsResult {
  const locale = useLocale();

  const {
    enabled = true,
    days = 14,
    startDate = new Date(),
    refetchInterval = 30000, // 30 seconds
  } = options;

  const startDateStr = format(startDate, 'yyyy-MM-dd');
  const endDateStr = format(addDays(startDate, days - 1), 'yyyy-MM-dd');

  const queryParams: GetAvailableSlotsParams = {
    instructorId: instructorId || '',
    startDate: startDateStr,
    endDate: endDateStr,
    durationMins: 45, // Default lesson duration
  };

  const query = useQuery(
    bookingQueryKeys.availableSlots(queryParams),
    async () => {
      if (!instructorId) {
        throw new Error('Instructor ID is required');
      }

      const response = await fetchAvailableSlots(
        instructorId,
        startDateStr,
        endDateStr
      );

      // Transform backend data to frontend format
      const transformedDays = response.data.map(day =>
        transformDay(day, locale)
      );

      return {
        days: transformedDays,
        settings: response.settings,
      };
    },
    {
      enabled: enabled && !!instructorId,
      staleTime: 15000, // 15 seconds
      cacheTime: 5 * 60 * 1000, // 5 minutes
      refetchInterval,
      refetchOnWindowFocus: true,
      onError: (error) => {
        console.error('Error fetching available slots:', error);
      },
    }
  );

  // Helper to get slots for a specific date
  const getSlotsForDate = (date: string): TimeSlot[] => {
    if (!query.data?.days) return [];
    const day = query.data.days.find(d => d.date === date);
    return day?.slots || [];
  };

  // Helper to get day info
  const getDayInfo = (date: string): AvailableDay | undefined => {
    if (!query.data?.days) return undefined;
    return query.data.days.find(d => d.date === date);
  };

  // Calculate total available slots
  const totalAvailableSlots = query.data?.days?.reduce(
    (sum, day) => sum + day.availableSlotCount,
    0
  ) || 0;

  return {
    days: query.data?.days || [],
    settings: query.data?.settings || null,
    isLoading: query.isLoading,
    isInitialLoading: query.isLoading && !query.data,
    isRefetching: query.isFetching && !!query.data,
    error: query.error as Error | null,
    isError: query.isError,
    refetch: query.refetch,
    getSlotsForDate,
    getDayInfo,
    totalAvailableSlots,
  };
}

/**
 * Hook to prefetch slots for an instructor
 * Useful for preloading data when hovering over instructor card
 */
export function usePrefetchAvailableSlots() {
  const queryClient = useQueryClient();
  const locale = useLocale();

  return async (instructorId: string, days = 14) => {
    const startDateStr = format(new Date(), 'yyyy-MM-dd');
    const endDateStr = format(addDays(new Date(), days - 1), 'yyyy-MM-dd');

    const queryParams: GetAvailableSlotsParams = {
      instructorId,
      startDate: startDateStr,
      endDate: endDateStr,
      durationMins: 45,
    };

    await queryClient.prefetchQuery(
      bookingQueryKeys.availableSlots(queryParams),
      async () => {
        const response = await fetchAvailableSlots(
          instructorId,
          startDateStr,
          endDateStr
        );

        const transformedDays = response.data.map(day =>
          transformDay(day, locale)
        );

        return {
          days: transformedDays,
          settings: response.settings,
        };
      },
      {
        staleTime: 15000,
      }
    );
  };
}

export default useAvailableSlots;
