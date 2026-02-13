import { setMinutes, setHours, getHours, getMinutes } from 'date-fns';
import { AddUpdateTrainingLessonInput } from '@/utils/validators/create-update-lesson.schema';
import compareObjects from '@/utils/compare-objects';
import lessonApi from '@/data/api/fs-manager/lesson-api';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import { QueryClient } from '@tanstack/react-query';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';

export const handleLessonSubmit = async (
  data: AddUpdateTrainingLessonInput,
  options: {
    courseId: string;
    lesson?: TLesson;
    defaultValues: any;
    queryClient: QueryClient;
    onSuccess: () => void;
    onError: (error: unknown) => void;
  }
) => {
  const isUpdate = !!options.lesson;

  // Combine date with start/end times and convert to ISO strings
  const startDateTime = setMinutes(
    setHours(data.date, getHours(data.start)),
    getMinutes(data.start)
  );
  const endDateTime = setMinutes(
    setHours(data.date, getHours(data.end)),
    getMinutes(data.end)
  );

  const newPayload = compareObjects(options.defaultValues, data as any);
  const payload = isUpdate
    ? {
        ...newPayload,
        ...(newPayload.start && { start: startDateTime.toISOString() }),
        ...(newPayload.end && { end: endDateTime.toISOString() }),
        ...(newPayload.date && { date: undefined }), // Exclude date field if it was changed
        date: undefined, // Always exclude date field
      }
    : {
        ...data,
        start: startDateTime.toISOString(),
        end: endDateTime.toISOString(),
        training_course_id: options.courseId,
        date: undefined, // Exclude date field
      };

  // Remove undefined and null fields
  const cleanPayload = Object.fromEntries(
    Object.entries(payload).filter(([_, v]) => v !== undefined && v !== null)
  );

  try {
    // Make API request
    isUpdate
      ? await lessonApi.update(options.lesson?.id as string, cleanPayload)
      : await lessonApi.create(cleanPayload);

    await options.queryClient.invalidateQueries({ queryKey: ['courses'] });

    const course = await courseApi.getOne(options.courseId);

    // Return course data for store update
    options.onSuccess();
    return course.data?.data;
  } catch (error) {
    options.onError(error);
    throw error;
  }
};
