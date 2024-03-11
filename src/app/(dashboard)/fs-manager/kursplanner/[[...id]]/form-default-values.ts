import type { addCourseInput } from '@/utils/validators/kursplanner-schema';

export function CoursePlannerDefaultValues (course?: addCourseInput) {
  return {
    name: course?.name || '',
    start_date: course?.start_date || '',
    end_date: course?.end_date || '',
    max_participants: course?.max_participants || '',
    overbooking: course?.overbooking || true,
    bookable_online: course?.bookable_online || true,
    class: course?.class || '',
  };
};
