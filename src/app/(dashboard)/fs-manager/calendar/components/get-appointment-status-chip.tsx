'use client';

import { Chip } from '@heroui/react';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import { useCommonTranslation } from '@/hooks/use-translation';

/**
 * Maps TrainingAppointmentStatus to translation keys in common.json
 */
const statusToTranslationKey: Record<TrainingAppointmentStatus, string> = {
  [TrainingAppointmentStatus.PENDING]: 'appointmentStatus.pending',
  [TrainingAppointmentStatus.PLANNED]: 'appointmentStatus.planned',
  [TrainingAppointmentStatus.COMPLETED]: 'appointmentStatus.completed',
  [TrainingAppointmentStatus.CANCELLED]: 'appointmentStatus.cancelled',
  [TrainingAppointmentStatus.FAILED]: 'appointmentStatus.failed',
  [TrainingAppointmentStatus.PASSED]: 'appointmentStatus.passed',
  [TrainingAppointmentStatus.ARCHIVED]: 'appointmentStatus.archived',
  [TrainingAppointmentStatus.RESCHEDULED]: 'appointmentStatus.rescheduled',
  [TrainingAppointmentStatus.MISSED]: 'appointmentStatus.missed',
};

/**
 * Maps TrainingAppointmentStatus to chip colors
 */
const statusToColor: Record<
  TrainingAppointmentStatus,
  'warning' | 'primary' | 'success' | 'danger' | 'default'
> = {
  [TrainingAppointmentStatus.PENDING]: 'warning',
  [TrainingAppointmentStatus.PLANNED]: 'primary',
  [TrainingAppointmentStatus.COMPLETED]: 'success',
  [TrainingAppointmentStatus.CANCELLED]: 'danger',
  [TrainingAppointmentStatus.FAILED]: 'danger',
  [TrainingAppointmentStatus.PASSED]: 'success',
  [TrainingAppointmentStatus.ARCHIVED]: 'default',
  [TrainingAppointmentStatus.RESCHEDULED]: 'warning',
  [TrainingAppointmentStatus.MISSED]: 'danger',
};

/**
 * React component that renders a status chip with proper i18n translation
 */
export function AppointmentStatusChip({
  status,
}: {
  status: TrainingAppointmentStatus;
}) {
  const { t } = useCommonTranslation();

  const translationKey = statusToTranslationKey[status];
  const color = statusToColor[status] || 'default';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const label = translationKey ? t(translationKey as any) : status;

  return <Chip color={color}>{label}</Chip>;
}

/**
 * @deprecated Use AppointmentStatusChip component instead for proper i18n support
 * This function is kept for backward compatibility but always returns German text
 */
export function getAppointmentStatusChip(status: TrainingAppointmentStatus) {
  // Fallback to German for backward compatibility
  const germanLabels: Record<TrainingAppointmentStatus, string> = {
    [TrainingAppointmentStatus.PENDING]: 'Ausstehend',
    [TrainingAppointmentStatus.PLANNED]: 'Geplant',
    [TrainingAppointmentStatus.COMPLETED]: 'Abgeschlossen',
    [TrainingAppointmentStatus.CANCELLED]: 'Abgesagt',
    [TrainingAppointmentStatus.FAILED]: 'Gescheitert',
    [TrainingAppointmentStatus.PASSED]: 'Bestanden',
    [TrainingAppointmentStatus.ARCHIVED]: 'Archiviert',
    [TrainingAppointmentStatus.RESCHEDULED]: 'Verschoben',
    [TrainingAppointmentStatus.MISSED]: 'Verpasst',
  };

  const color = statusToColor[status] || 'default';
  const label = germanLabels[status] || status;

  return <Chip color={color}>{label}</Chip>;
}
