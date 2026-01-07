import { getCalendarFormDependencies } from '../helper/fahrschule/calendar';

/**
 * Calendar API for FS-Manager dashboard
 */
const calendarApi = {
  /**
   * Get calendar form dependencies (instructors, vehicles) filtered by user permissions.
   * Returns permission flags so the frontend knows what to display.
   */
  getFormDependencies: getCalendarFormDependencies,
};

export default calendarApi;
