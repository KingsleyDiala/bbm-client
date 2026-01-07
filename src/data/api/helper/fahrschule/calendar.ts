import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

/**
 * Instructor data for calendar dropdowns
 */
export interface CalendarInstructor {
  id: string;
  name: string;
  email: string;
  image: { url: string } | null;
  availability: {
    day: string;
    is_available: boolean;
    from_time: string;
    till_time: string;
  }[];
}

/**
 * Vehicle data for calendar dropdowns
 */
export interface CalendarVehicle {
  id: string;
  name: string;
  licensePlate: string;
}

/**
 * Calendar form dependencies response
 */
export interface CalendarFormDependencies {
  instructors: CalendarInstructor[];
  vehicles: CalendarVehicle[];
  permissions: {
    canViewInstructors: boolean;
    canViewVehicles: boolean;
    canManageBookings: boolean;
  };
}

/**
 * API response wrapper
 */
interface CalendarFormDependenciesResponse {
  success: boolean;
  data: CalendarFormDependencies;
}

/**
 * Get calendar form dependencies filtered by user permissions.
 *
 * Returns:
 * - Instructors (if user has READ_INSTRUCTORS permission)
 * - Vehicles (if user has READ_VEHICLES permission)
 * - Permission flags so frontend knows what to display
 *
 * SUPER_ADMIN and ADMIN roles always have full access.
 */
export async function getCalendarFormDependencies(): Promise<
  AxiosResponse<CalendarFormDependenciesResponse>
> {
  return accountApi.get('/fahrschule/calendar/form-dependencies');
}
