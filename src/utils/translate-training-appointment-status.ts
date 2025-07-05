import { TrainingAppointmentStatus } from 'store/fs-manager/types';

const statusTranslations: Record<
  TrainingAppointmentStatus,
  { de: string; en: string }
> = {
  PLANNED: { de: 'Geplant', en: 'Planned' },
  COMPLETED: { de: 'Abgeschlossen', en: 'Completed' },
  CANCELLED: { de: 'Abgesagt', en: 'Cancelled' },
  PENDING: { de: 'Ausstehend', en: 'Pending' },
  PASSED: { de: 'Bestanden', en: 'Passed' },
  FAILED: { de: 'Gescheitert', en: 'Failed' },
  ARCHIVED: { de: 'Archiviert', en: 'Archived' },
  RESCHEDULED: { de: 'Verschoben', en: 'Rescheduled' },
  MISSED: { de: 'Verpasst', en: 'Missed' },
};

export function translateTrainingAppointmentStatus(
  status: TrainingAppointmentStatus,
  lang: 'de' | 'en' = 'de'
): string {
  const translation = statusTranslations[status];
  if (!translation) return status;
  return translation[lang];
}
