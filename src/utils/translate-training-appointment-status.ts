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
  FAILED: { de: 'Nicht bestanden', en: 'Failed' },
};

export function translateTrainingAppointmentStatus(
  status: TrainingAppointmentStatus,
  lang: 'de' | 'en' = 'de'
): string {
  const translation = statusTranslations[status];
  if (!translation) return status;
  return translation[lang];
}
