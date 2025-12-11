import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';

/**
 * Lesson status translations mapping German API statuses to translated display values
 */
const lessonStatusTranslations: Record<
  LessonStatus,
  { de: string; en: string }
> = {
  [LessonStatus.GEPLANT]: { de: 'Geplant', en: 'Scheduled' },
  [LessonStatus.ABGESCHLOSSEN]: { de: 'Abgeschlossen', en: 'Completed' },
  [LessonStatus.VERPASST]: { de: 'Verpasst', en: 'Missed' },
  [LessonStatus.ABGESAGT]: { de: 'Abgesagt', en: 'Cancelled' },
  [LessonStatus.VERSCHOBEN]: { de: 'Verschoben', en: 'Rescheduled' },
  [LessonStatus.ARCHIVIERT]: { de: 'Archiviert', en: 'Archived' },
};

/**
 * Status badge color mapping for consistent UI styling
 */
export const lessonStatusColors: Record<
  LessonStatus,
  'warning' | 'success' | 'danger' | 'info' | 'secondary'
> = {
  [LessonStatus.GEPLANT]: 'warning',
  [LessonStatus.ABGESCHLOSSEN]: 'success',
  [LessonStatus.VERPASST]: 'danger',
  [LessonStatus.ABGESAGT]: 'danger',
  [LessonStatus.VERSCHOBEN]: 'warning',
  [LessonStatus.ARCHIVIERT]: 'secondary',
};

/**
 * Status text color mapping for consistent UI styling
 */
export const lessonStatusTextColors: Record<LessonStatus, string> = {
  [LessonStatus.GEPLANT]: 'text-orange-dark',
  [LessonStatus.ABGESCHLOSSEN]: 'text-green-dark',
  [LessonStatus.VERPASST]: 'text-red-dark',
  [LessonStatus.ABGESAGT]: 'text-red-dark',
  [LessonStatus.VERSCHOBEN]: 'text-orange-dark',
  [LessonStatus.ARCHIVIERT]: 'text-gray-600',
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
  return status === LessonStatus.GEPLANT || status === LessonStatus.VERSCHOBEN;
}

/**
 * Check if a lesson can be marked as incomplete (reverted to scheduled)
 * @param status - The current lesson status
 * @returns Whether the lesson can be marked as incomplete
 */
export function canMarkAsIncomplete(status: LessonStatus | string): boolean {
  return status === LessonStatus.ABGESCHLOSSEN;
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
    return LessonStatus.ABGESCHLOSSEN;
  }
  if (canMarkAsIncomplete(status)) {
    return LessonStatus.GEPLANT;
  }
  return null;
}
