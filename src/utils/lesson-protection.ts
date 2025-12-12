import {
  TLesson,
  LessonStatus,
  TLessonAttendance,
} from '@/data/api/helper/fahrschule/lesson';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';

/**
 * Lesson Protection Utilities
 *
 * These utilities help determine which actions are available/disabled
 * based on lesson state (signed attendances, status, etc.)
 */

// Check if a lesson has any signed attendances
export function hasSignedAttendances(lesson: TLesson): boolean {
  return (
    lesson.attendances?.some(
      (attendance: TLessonAttendance) =>
        attendance.signature_id != null || attendance.signed_at != null
    ) ?? false
  );
}

// Check if lesson is completed
export function isLessonCompleted(lesson: TLesson): boolean {
  return lesson.status === LessonStatus.ABGESCHLOSSEN;
}

// Check if lesson is cancelled
export function isLessonCancelled(lesson: TLesson): boolean {
  return lesson.status === LessonStatus.ABGESAGT;
}

// Check if lesson is archived
export function isLessonArchived(lesson: TLesson): boolean {
  return lesson.archived_at != null;
}

// Get the protection status of a lesson
export interface LessonProtectionStatus {
  isLocked: boolean;
  isCompleted: boolean;
  isCancelled: boolean;
  isArchived: boolean;
  hasSignatures: boolean;
  // Actions that should be disabled
  canDelete: boolean;
  canEditDateTime: boolean;
  canEditInstructor: boolean;
  canAddStudents: boolean;
  canRemoveChapter: boolean;
  canCancel: boolean;
  canEditDescription: boolean;
  canViewAttendance: boolean;
  canMarkAsComplete: boolean;
  canMarkAsIncomplete: boolean;
  // Tooltip message key for locked state
  lockReasonKey: string | null;
}

export function getLessonProtectionStatus(
  lesson: TLesson
): LessonProtectionStatus {
  const hasSignatures = hasSignedAttendances(lesson);
  const isCompleted = isLessonCompleted(lesson);
  const isCancelled = isLessonCancelled(lesson);
  const isArchived = isLessonArchived(lesson);

  // Determine lock reason priority
  let lockReasonKey: string | null = null;
  if (hasSignatures) {
    lockReasonKey = 'protection.lessonHasSignatures';
  } else if (isCompleted) {
    lockReasonKey = 'protection.lessonCompleted';
  } else if (isCancelled) {
    lockReasonKey = 'protection.lessonCancelled';
  } else if (isArchived) {
    lockReasonKey = 'protection.lessonArchived';
  }

  const isLocked = hasSignatures || isCompleted || isCancelled || isArchived;

  return {
    isLocked,
    isCompleted,
    isCancelled,
    isArchived,
    hasSignatures,
    // Delete: disabled if has signatures, completed, cancelled, or archived
    canDelete: !hasSignatures && !isCompleted && !isCancelled && !isArchived,
    // Edit date/time: disabled if has signatures or completed/cancelled/archived
    canEditDateTime:
      !hasSignatures && !isCompleted && !isCancelled && !isArchived,
    // Edit instructor: disabled if has signatures or completed/cancelled/archived
    canEditInstructor:
      !hasSignatures && !isCompleted && !isCancelled && !isArchived,
    // Add students: disabled if completed, cancelled, or archived
    canAddStudents: !isCompleted && !isCancelled && !isArchived,
    // Remove chapter: disabled if has signatures or completed/cancelled/archived
    canRemoveChapter:
      !hasSignatures && !isCompleted && !isCancelled && !isArchived,
    // Cancel: disabled if already cancelled, completed, or archived
    canCancel: !isCancelled && !isCompleted && !isArchived,
    // Edit description: always allowed except when archived
    canEditDescription: !isArchived,
    // View attendance: always allowed
    canViewAttendance: true,
    // Mark as complete: only if not cancelled, not archived, and not already completed
    canMarkAsComplete: !isCancelled && !isArchived && !isCompleted,
    // Mark as incomplete: only if completed and not cancelled or archived
    canMarkAsIncomplete: isCompleted && !isCancelled && !isArchived,
    lockReasonKey,
  };
}

/**
 * Course Protection Utilities
 */

// Check if any lesson in the course has signed attendances
export function courseHasSignedAttendances(course: TTrainingCourse): boolean {
  return (
    course.lessons?.some((lesson: TLesson) => hasSignedAttendances(lesson)) ??
    false
  );
}

// Check if course is completed
export function isCourseCompleted(course: TTrainingCourse): boolean {
  return course.status?.toLowerCase() === 'abgeschlossen';
}

// Check if course has student progress (any attendances marked)
export function courseHasStudentProgress(course: TTrainingCourse): boolean {
  return (
    course.lessons?.some(
      (lesson: TLesson) =>
        lesson.attendances?.some(
          (attendance: TLessonAttendance) => attendance.status !== 'AUSSTEHEND'
        )
    ) ?? false
  );
}

// Check if course is archived
export function isCourseArchived(course: TTrainingCourse): boolean {
  return course.archived_at != null;
}

// Get the protection status of a course
export interface CourseProtectionStatus {
  isLocked: boolean;
  isCompleted: boolean;
  isArchived: boolean;
  hasSignedAttendances: boolean;
  hasStudentProgress: boolean;
  // Actions that should be disabled
  canDelete: boolean;
  canEdit: boolean;
  canAddLesson: boolean;
  canArchive: boolean;
  // Tooltip message key for locked state
  lockReasonKey: string | null;
}

export function getCourseProtectionStatus(
  course: TTrainingCourse
): CourseProtectionStatus {
  const hasSignedAtt = courseHasSignedAttendances(course);
  const isCompleted = isCourseCompleted(course);
  const hasProgress = courseHasStudentProgress(course);
  const isArchived = isCourseArchived(course);

  // Determine lock reason priority
  let lockReasonKey: string | null = null;
  if (hasSignedAtt) {
    lockReasonKey = 'protection.courseHasSignatures';
  } else if (isCompleted) {
    lockReasonKey = 'protection.courseCompleted';
  } else if (hasProgress) {
    lockReasonKey = 'protection.courseHasProgress';
  } else if (isArchived) {
    lockReasonKey = 'protection.courseArchived';
  }

  const isLocked = hasSignedAtt || isCompleted || hasProgress || isArchived;

  return {
    isLocked,
    isCompleted,
    isArchived,
    hasSignedAttendances: hasSignedAtt,
    hasStudentProgress: hasProgress,
    // Delete: disabled if has signed attendances, completed, has progress, or archived
    canDelete: !hasSignedAtt && !isCompleted && !hasProgress,
    // Edit: allowed unless archived
    canEdit: !isArchived,
    // Add lesson: allowed unless completed or archived
    canAddLesson: !isCompleted && !isArchived,
    // Archive: always allowed
    canArchive: true,
    lockReasonKey,
  };
}
