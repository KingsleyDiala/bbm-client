import { DrivingAppointmentTypes } from 'store/fs-manager/types';

/**
 * Comprehensive mapping from German appointment type values to translation keys
 * Covers: DrivingAppointmentTypes, EntryTypes, TrainingTestType, LessonType
 * This is needed because the database stores German values, but we need English keys for i18n
 */
export const appointmentTypeToKey: Record<string, string> = {
  // === DrivingAppointmentTypes (10 types) ===
  [DrivingAppointmentTypes.BasicDrivingTask]: 'BasicDrivingTask',
  [DrivingAppointmentTypes.PracticeDrive]: 'PracticeDrive',
  [DrivingAppointmentTypes.HighwayDrive]: 'HighwayDrive',
  [DrivingAppointmentTypes.CountryDrive]: 'CountryDrive',
  [DrivingAppointmentTypes.NightDrive]: 'NightDrive',
  [DrivingAppointmentTypes.GearShiftCompetence]: 'GearShiftCompetence',
  [DrivingAppointmentTypes.MissedLesson]: 'MissedLesson',
  [DrivingAppointmentTypes.Instruction]: 'Instruction',
  [DrivingAppointmentTypes.SimulatorSession]: 'SimulatorSession',
  [DrivingAppointmentTypes.ManualTraining]: 'ManualTraining',

  // === TrainingTestType (2 types) ===
  Praxis: 'PRACTICAL',
  Theorie: 'THEORY',

  // === Additional EntryTypes that appear on calendar ===
  'Übungsfahrt Typ 1': 'PracticeDriveType1',
  'Übungsfahrt Typ 2': 'PracticeDriveType2',
  Beleuchtungsfahrt: 'NightDriveLighting',
  Prüfungsfahrt: 'ExamDrive',
  Testfahrt: 'TestDrive',
  'Praktische Übung': 'PracticalExercise',
  Beobachtungsfahrt: 'ObservationDrive',
  'Sonstige/Fehlstunde': 'OtherMissedLesson',
  'Theoretische Prüfung': 'TheoryExam',
  'Praktische Prüfung': 'PracticalExam',

  // === LessonType enum values (English in database) ===
  NORMAL: 'NORMAL',
  HIGHWAY: 'LessonHighway',
  OVERLAND: 'LessonOverland',
  NIGHT: 'LessonNight',
  SPECIAL: 'LessonSpecial',
  THEORY: 'LessonTheory',
  EXAM: 'LessonExam',
  SIMULATOR: 'LessonSimulator',

  // === TrainingHoursType enum values (English from API) ===
  PRACTICAL: 'PRACTICAL',
  SPECIAL_HIGHWAY: 'SPECIAL_HIGHWAY',
  SPECIAL_RURAL: 'SPECIAL_RURAL',
  SPECIAL_NIGHT: 'SPECIAL_NIGHT',
  BASIC_DRIVING_TASK: 'BASIC_DRIVING_TASK',
  PRACTICE_TYPE1: 'PRACTICE_TYPE1',
  PRACTICE_TYPE2: 'PRACTICE_TYPE2',
  MANUAL_TRANSMISSION: 'MANUAL_TRANSMISSION',
  MANUAL_COMPETENCY: 'MANUAL_COMPETENCY',
  TEST_DRIVE: 'TEST_DRIVE',
  OBSERVATION: 'OBSERVATION',
  PRACTICAL_EXERCISE: 'PRACTICAL_EXERCISE',
  EXAM_DRIVE: 'EXAM_DRIVE',
  MISSED_LESSON: 'MISSED_LESSON',
  OTHER: 'OTHER',

  // === Direct product name mappings ===
  Normal: 'NORMAL',
  'Normale Fahrstunde': 'NORMAL',

  // === Compound product names from price lists ===
  'Nachtfahrt/Beleuchtungsfahrt': 'NightLightingDrive',
};

/**
 * Get the translation key for an appointment type or product name
 * @param type - The appointment type or product name (German or English)
 * @returns The translation key for i18n lookup
 */
export function getAppointmentTypeKey(type: string): string | undefined {
  return appointmentTypeToKey[type];
}

/**
 * Generic translation function type that accepts any key
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TranslationFn = (
  key: any,
  values?: Record<string, string | number>
) => string;

/**
 * Translate an appointment type or product name using the provided translation function
 * @param type - The appointment type or product name
 * @param t - The translation function (from useTranslations or useCommonTranslation)
 * @returns The translated string, or the original type if no translation found
 */
export function translateAppointmentType(
  type: string,
  t: TranslationFn
): string {
  const translationKey = appointmentTypeToKey[type];
  if (translationKey) {
    return t(`trainingTypes.${translationKey}`);
  }
  // Fallback to original type if no translation found
  return type;
}
