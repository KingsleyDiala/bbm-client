import { LessonStatus, TLesson } from '@/data/api/helper/fahrschule/lesson';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

export const buildInstructorOptions = (instructors: any[]) => {
  return instructors.map((instructor) => ({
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
      (lesson) => lesson.status !== LessonStatus.ARCHIVIERT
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
    .map((chapter: any) => ({
      name: `${chapter.name}`,
      id: chapter.id,
      class_id: chapter.class_id,
      description: `${chapter.description}  -  ${chapter.classes}`,
      avatar: '',
      key: chapter.id,
      value: chapter.id,
    }));
};
