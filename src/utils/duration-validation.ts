/**
 * Duration Validation Utility
 *
 * Validates and adjusts lesson durations based on lesson type constraints.
 * Mirrors backend configuration from ba-server/src/config/lesson-types.ts
 */

// ============================================================================
// Lesson Type Configuration (mirrors backend)
// ============================================================================

export enum LessonType {
  NORMAL = 'NORMAL',
  HIGHWAY = 'HIGHWAY',
  OVERLAND = 'OVERLAND',
  NIGHT = 'NIGHT',
  SPECIAL = 'SPECIAL',
  EXAM = 'EXAM',
  THEORY = 'THEORY',
  SIMULATOR = 'SIMULATOR',
}

export interface DurationConstraints {
  min: number;
  max: number;
}

/**
 * Duration constraints by lesson type
 * These values must match the backend configuration
 */
export const DURATION_CONSTRAINTS: Record<LessonType, DurationConstraints> = {
  [LessonType.NORMAL]: { min: 45, max: 135 },
  [LessonType.HIGHWAY]: { min: 90, max: 180 },
  [LessonType.OVERLAND]: { min: 90, max: 180 },
  [LessonType.NIGHT]: { min: 45, max: 135 },
  [LessonType.SPECIAL]: { min: 45, max: 180 },
  [LessonType.EXAM]: { min: 45, max: 90 },
  [LessonType.THEORY]: { min: 45, max: 90 },
  [LessonType.SIMULATOR]: { min: 45, max: 90 },
};

/**
 * Default constraints for unknown lesson types
 */
export const DEFAULT_CONSTRAINTS: DurationConstraints = {
  min: 45,
  max: 180,
};

// ============================================================================
// Validation Result Types
// ============================================================================

export interface DurationValidationResult {
  /** Adjusted duration in minutes */
  adjustedDuration: number;
  /** Whether the duration was extended to meet minimum */
  wasExtended: boolean;
  /** Whether the duration was truncated to meet maximum */
  wasTruncated: boolean;
  /** Original duration before adjustment */
  originalDuration: number;
  /** Minimum allowed duration for this lesson type */
  minDuration: number;
  /** Maximum allowed duration for this lesson type */
  maxDuration: number;
  /** Whether the original duration was valid (no adjustment needed) */
  isValid: boolean;
}

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Get duration constraints for a lesson type
 *
 * @param lessonType - The lesson type string (e.g., 'NORMAL', 'HIGHWAY')
 * @returns Duration constraints { min, max }
 */
export function getDurationConstraints(
  lessonType?: string
): DurationConstraints {
  if (!lessonType) {
    return DEFAULT_CONSTRAINTS;
  }

  const upperType = lessonType.toUpperCase() as LessonType;
  return DURATION_CONSTRAINTS[upperType] || DEFAULT_CONSTRAINTS;
}

/**
 * Validate and adjust duration based on lesson type constraints
 *
 * If duration is below minimum, it will be extended.
 * If duration is above maximum, it will be truncated.
 *
 * @param durationMins - Duration in minutes
 * @param lessonType - Lesson type string (e.g., 'NORMAL', 'HIGHWAY')
 * @returns Validation result with adjusted duration and flags
 */
export function validateAndAdjustDuration(
  durationMins: number,
  lessonType?: string
): DurationValidationResult {
  const constraints = getDurationConstraints(lessonType);

  const result: DurationValidationResult = {
    adjustedDuration: durationMins,
    wasExtended: false,
    wasTruncated: false,
    originalDuration: durationMins,
    minDuration: constraints.min,
    maxDuration: constraints.max,
    isValid: true,
  };

  if (durationMins < constraints.min) {
    result.adjustedDuration = constraints.min;
    result.wasExtended = true;
    result.isValid = false;
  } else if (durationMins > constraints.max) {
    result.adjustedDuration = constraints.max;
    result.wasTruncated = true;
    result.isValid = false;
  }

  return result;
}

/**
 * Check if a duration is valid for a lesson type (without adjusting)
 *
 * @param durationMins - Duration in minutes
 * @param lessonType - Lesson type string
 * @returns Whether the duration is within valid range
 */
export function isDurationValid(
  durationMins: number,
  lessonType?: string
): boolean {
  const constraints = getDurationConstraints(lessonType);
  return durationMins >= constraints.min && durationMins <= constraints.max;
}

/**
 * Calculate how many units (lessons) a duration represents
 * Each unit is typically 45 minutes
 *
 * @param durationMins - Duration in minutes
 * @param unitDuration - Duration per unit (default 45 minutes)
 * @returns Number of units
 */
export function calculateUnits(
  durationMins: number,
  unitDuration: number = 45
): number {
  return Math.max(1, Math.round(durationMins / unitDuration));
}

/**
 * Calculate end time given start time and duration
 *
 * @param startTime - Start time in HH:mm format
 * @param durationMins - Duration in minutes
 * @returns End time in HH:mm format
 */
export function calculateEndTime(
  startTime: string,
  durationMins: number
): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationMins;
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = totalMinutes % 60;
  return `${endHours.toString().padStart(2, '0')}:${endMinutes
    .toString()
    .padStart(2, '0')}`;
}
