import { LessonStatus, TLesson } from '@/data/api/helper/fahrschule/lesson';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

export const buildInstructorOptions = (instructors: any[]) => {
  return instructors.filter((i) => i.status === 'ACTIVE').map((instructor) => ({
    name: `${instructor.first_name} ${instructor.last_name}`,
    id: instructor.id,
    value: instructor.id,
    email: instructor.email,
    avatar: instructor.image?.url as string,
    key: instructor.id,
  }));
};

export const buildStudentOptions = (
  students: any[],
  currentCourse?: TTrainingCourse
) => {
  // If currentCourse is provided, use its students, otherwise use the students array
  const studentList = currentCourse?.students || students;

  return studentList.map((student) => ({
    name: `${student.first_name} ${student.last_name}`,
    id: student.id,
    value: student.id,
    email: student.email,
    avatar: student.image?.url as string,
    key: student.id,
  }));
};

export const buildChapterOptions = (
  chapters: any[],
  currentCourse: TTrainingCourse,
  currentLesson?: TLesson
) => {
  // Get active lessons (exclude archived lessons)
  const activeLessons =
    currentCourse?.lessons?.filter(
      (lesson) => lesson.status !== LessonStatus.ARCHIVED
    ) || [];

  // Get chapter IDs that are already used in other active lessons
  const unavailable_id = currentLesson
    ? activeLessons
        .filter((lesson) => lesson.id !== currentLesson?.id)
        .flatMap((lesson) => lesson.chapters.map((chapter) => chapter.id))
    : activeLessons.flatMap((lesson) =>
        lesson.chapters.map((chapter) => chapter.id)
      );

  // Ensure chapters is an array before filtering
  if (!Array.isArray(chapters)) {
    return [];
  }

  // Filter out chapters that are already used in other active lessons
  return (chapters as any[])
    .filter((chapter: any) => !unavailable_id.includes(chapter.id))
    .map((chapter: any) => {
      // Format class names for display (comma-separated list)
      const classNames = Array.isArray(chapter.classes)
        ? chapter.classes.map((c: any) => c.name).join(', ')
        : '';
      // Get class IDs for matching
      const classIds = Array.isArray(chapter.classes)
        ? chapter.classes.map((c: any) => c.id)
        : [];

      return {
        name: `${chapter.name}`,
        id: chapter.id,
        classes: chapter.classes, // Keep full class objects for matching
        classIds, // Array of class IDs for easy filtering
        description: chapter.description
          ? `${chapter.description} - ${classNames}`
          : classNames,
        avatar: '',
        key: chapter.id,
        value: chapter.id,
      };
    });
};
