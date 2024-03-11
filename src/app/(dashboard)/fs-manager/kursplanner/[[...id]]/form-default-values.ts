import type { addCourseInput } from '@/utils/validators/kursplanner-schema';
import { parseISO } from 'date-fns';

export function CoursePlannerDefaultValues (course?: addCourseInput) {
  return {
    name: course?.name || '',
    start_date: course?.start_date && parseISO(course?.start_date as string) || '',
    end_date: course?.end_date && parseISO(course?.end_date as string) || '',
    max_participants: course?.max_participants || '',
    overbooking: course?.overbooking || true,
    bookable_online: course?.bookable_online || true,
    class: course?.class || '',
  };
};
