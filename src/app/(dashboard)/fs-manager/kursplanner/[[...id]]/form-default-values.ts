import type { TrainingCourseModel } from '@/data/api/helper/fahrschule/course';
import { parseISO } from 'date-fns';

export function CoursePlannerDefaultValues(
  course?: TrainingCourseModel | null | undefined
) {
  return {
    name: course?.name || '',
    description: course?.description || '',
    // @ts-ignore
    start_date: (course?.start_date && parseISO(course?.start_date)) || '',
    // @ts-ignore
    end_date: (course?.end_date && parseISO(course?.end_date)) || '',
    max_participants: course?.max_participants || '',
    overbooking: course?.overbooking || true,
    bookable_online: course?.bookable_online || true,
    classes: course?.classes || '',
  };
}
