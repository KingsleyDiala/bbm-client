import { AttendanceStatus } from '@/data/api/helper/fahrschule/lesson';

/**
 * Attendance status translations mapping German API statuses to translated display values
 */
const attendanceStatusTranslations: Record<
  AttendanceStatus,
  { de: string; en: string }
> = {
  [AttendanceStatus.ANWESEND]: { de: 'Anwesend', en: 'Present' },
  [AttendanceStatus.ABWESEND]: { de: 'Abwesend', en: 'Absent' },
  [AttendanceStatus.ENTSCHULDIGT]: { de: 'Entschuldigt', en: 'Excused' },
  [AttendanceStatus.AUSSTEHEND]: { de: 'Ausstehend', en: 'Pending' },
};

/**
 * Status badge color mapping for consistent UI styling
 */
export const attendanceStatusColors: Record<
  AttendanceStatus,
  'success' | 'danger' | 'warning' | 'secondary'
> = {
  [AttendanceStatus.ANWESEND]: 'success', // Green - Present
  [AttendanceStatus.ABWESEND]: 'danger', // Red - Absent
  [AttendanceStatus.ENTSCHULDIGT]: 'warning', // Yellow/Orange - Excused
  [AttendanceStatus.AUSSTEHEND]: 'secondary', // Gray - Pending
};

/**
 * Status text color mapping for consistent UI styling
 */
export const attendanceStatusTextColors: Record<AttendanceStatus, string> = {
  [AttendanceStatus.ANWESEND]: 'text-green-dark',
  [AttendanceStatus.ABWESEND]: 'text-red-dark',
  [AttendanceStatus.ENTSCHULDIGT]: 'text-orange-dark',
  [AttendanceStatus.AUSSTEHEND]: 'text-gray-600 dark:text-gray-400',
};

/**
 * Status icon colors for consistent UI styling
 */
export const attendanceStatusIconColors: Record<AttendanceStatus, string> = {
  [AttendanceStatus.ANWESEND]: 'text-green-500',
  [AttendanceStatus.ABWESEND]: 'text-red-500',
  [AttendanceStatus.ENTSCHULDIGT]: 'text-orange-500',
  [AttendanceStatus.AUSSTEHEND]: 'text-gray-400',
};

/**
 * Translates an attendance status from German API value to the display value
 * @param status - The status from the API (German enum value)
 * @param lang - The target language ('de' or 'en'), defaults to 'en'
 * @returns The translated status string for display
 */
export function translateAttendanceStatus(
  status: AttendanceStatus | string,
  lang: 'de' | 'en' = 'en'
): string {
  const translation = attendanceStatusTranslations[status as AttendanceStatus];
  if (!translation) return status;
  return translation[lang];
}

/**
 * Gets the badge color for an attendance status
 * @param status - The attendance status
 * @returns The color string for Badge component
 */
export function getAttendanceStatusColor(
  status: AttendanceStatus | string
): 'success' | 'danger' | 'warning' | 'secondary' {
  return attendanceStatusColors[status as AttendanceStatus] || 'secondary';
}

/**
 * Gets the text color class for an attendance status
 * @param status - The attendance status
 * @returns The Tailwind text color class
 */
export function getAttendanceStatusTextColor(
  status: AttendanceStatus | string
): string {
  return (
    attendanceStatusTextColors[status as AttendanceStatus] ||
    'text-gray-600 dark:text-gray-400'
  );
}

/**
 * Gets the icon color class for an attendance status
 * @param status - The attendance status
 * @returns The Tailwind text color class for icons
 */
export function getAttendanceStatusIconColor(
  status: AttendanceStatus | string
): string {
  return (
    attendanceStatusIconColors[status as AttendanceStatus] || 'text-gray-400'
  );
}

/**
 * Get the next attendance status in the cycle for quick toggling
 * Cycle: AUSSTEHEND → ANWESEND → ABWESEND → ENTSCHULDIGT → AUSSTEHEND
 * @param status - The current attendance status
 * @returns The next status in the cycle
 */
export function getNextAttendanceStatus(
  status: AttendanceStatus | string
): AttendanceStatus {
  const cycle: AttendanceStatus[] = [
    AttendanceStatus.AUSSTEHEND,
    AttendanceStatus.ANWESEND,
    AttendanceStatus.ABWESEND,
    AttendanceStatus.ENTSCHULDIGT,
  ];

  const currentIndex = cycle.indexOf(status as AttendanceStatus);
  if (currentIndex === -1) return AttendanceStatus.AUSSTEHEND;

  const nextIndex = (currentIndex + 1) % cycle.length;
  return cycle[nextIndex];
}

/**
 * Get all attendance status options for dropdowns/selects
 * @param lang - The target language ('de' or 'en')
 * @returns Array of options with value, label, and color
 */
export function getAttendanceStatusOptions(lang: 'de' | 'en' = 'en') {
  return Object.values(AttendanceStatus).map((status) => ({
    value: status,
    label: translateAttendanceStatus(status, lang),
    color: getAttendanceStatusColor(status),
    textColor: getAttendanceStatusTextColor(status),
  }));
}

/**
 * Check if a student was marked as present (attended)
 * @param status - The attendance status
 * @returns Whether the student was present
 */
export function isPresent(status: AttendanceStatus | string): boolean {
  return status === AttendanceStatus.ANWESEND;
}

/**
 * Check if a student was marked as absent (without excuse)
 * @param status - The attendance status
 * @returns Whether the student was absent without excuse
 */
export function isAbsent(status: AttendanceStatus | string): boolean {
  return status === AttendanceStatus.ABWESEND;
}

/**
 * Check if a student was marked as excused
 * @param status - The attendance status
 * @returns Whether the student was excused
 */
export function isExcused(status: AttendanceStatus | string): boolean {
  return status === AttendanceStatus.ENTSCHULDIGT;
}

/**
 * Check if attendance is still pending/not recorded
 * @param status - The attendance status
 * @returns Whether attendance is pending
 */
export function isPending(status: AttendanceStatus | string): boolean {
  return status === AttendanceStatus.AUSSTEHEND;
}
