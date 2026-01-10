import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';

/**
 * Lesson status translations mapping English API statuses to translated display values
 */
const lessonStatusTranslations: Record<
  LessonStatus,
  { de: string; en: string }
> = {
  [LessonStatus.SCHEDULED]: { de: 'Geplant', en: 'Scheduled' },
  [LessonStatus.COMPLETED]: { de: 'Abgeschlossen', en: 'Completed' },
  [LessonStatus.MISSED]: { de: 'Verpasst', en: 'Missed' },
  [LessonStatus.CANCELLED]: { de: 'Abgesagt', en: 'Cancelled' },
  [LessonStatus.RESCHEDULED]: { de: 'Verschoben', en: 'Rescheduled' },
  [LessonStatus.ARCHIVED]: { de: 'Archiviert', en: 'Archived' },
};

/**
 * Status badge color mapping for consistent UI styling
 */
export const lessonStatusColors: Record<
  LessonStatus,
  'warning' | 'success' | 'danger' | 'info' | 'secondary'
> = {
  [LessonStatus.SCHEDULED]: 'warning',
  [LessonStatus.COMPLETED]: 'success',
  [LessonStatus.MISSED]: 'danger',
  [LessonStatus.CANCELLED]: 'danger',
  [LessonStatus.RESCHEDULED]: 'warning',
  [LessonStatus.ARCHIVED]: 'secondary',
};

/**
 * Status text color mapping for consistent UI styling
 */
export const lessonStatusTextColors: Record<LessonStatus, string> = {
  [LessonStatus.SCHEDULED]: 'text-orange-dark',
  [LessonStatus.COMPLETED]: 'text-green-dark',
  [LessonStatus.MISSED]: 'text-red-dark',
  [LessonStatus.CANCELLED]: 'text-red-dark',
  [LessonStatus.RESCHEDULED]: 'text-orange-dark',
  [LessonStatus.ARCHIVED]: 'text-gray-600',
};

/**
 * Translates a lesson status from German API value to the display value
 * @param status - The status from the API (German enum value)
 * @param lang - The target language ('de' or 'en'), defaults to 'de'
 * @returns The translated status string for display
 */
export function translateLessonStatus(
  status: LessonStatus | string,
  lang: 'de' | 'en' = 'de'
): string {
  const translation = lessonStatusTranslations[status as LessonStatus];
  if (!translation) return status;
  return translation[lang];
}

/**
 * Gets the badge color for a lesson status
 * @param status - The lesson status
 * @returns The color string for Badge component
 */
export function getLessonStatusColor(
  status: LessonStatus | string
): 'warning' | 'success' | 'danger' | 'info' | 'secondary' {
  return lessonStatusColors[status as LessonStatus] || 'secondary';
}

/**
 * Gets the text color class for a lesson status
 * @param status - The lesson status
 * @returns The Tailwind text color class
 */
export function getLessonStatusTextColor(
  status: LessonStatus | string
): string {
  return lessonStatusTextColors[status as LessonStatus] || 'text-gray-600';
}

/**
 * Check if a lesson can be marked as completed
 * @param status - The current lesson status
 * @returns Whether the lesson can be marked as completed
 */
export function canMarkAsCompleted(status: LessonStatus | string): boolean {
  return (
    status === LessonStatus.SCHEDULED || status === LessonStatus.RESCHEDULED
  );
}

/**
 * Check if a lesson can be marked as incomplete (reverted to scheduled)
 * @param status - The current lesson status
 * @returns Whether the lesson can be marked as incomplete
 */
export function canMarkAsIncomplete(status: LessonStatus | string): boolean {
  return status === LessonStatus.COMPLETED;
}

/**
 * Get the next logical status for toggling completion
 * @param status - The current lesson status
 * @returns The next status to toggle to, or null if cannot toggle
 */
export function getToggleCompletionStatus(
  status: LessonStatus | string
): LessonStatus | null {
  if (canMarkAsCompleted(status)) {
    return LessonStatus.COMPLETED;
  }
  if (canMarkAsIncomplete(status)) {
    return LessonStatus.SCHEDULED;
  }
  return null;
}
