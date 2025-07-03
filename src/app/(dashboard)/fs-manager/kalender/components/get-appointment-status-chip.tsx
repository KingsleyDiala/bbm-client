import { Chip } from '@heroui/react';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import { translateTrainingAppointmentStatus } from '@/utils/translate-training-appointment-status';

export function getAppointmentStatusChip(status: TrainingAppointmentStatus) {
  switch (status) {
    case TrainingAppointmentStatus.PENDING:
      return (
        <Chip color="warning">
          {translateTrainingAppointmentStatus(status)}
        </Chip>
      );
    case TrainingAppointmentStatus.PLANNED:
      return (
        <Chip color="primary">
          {translateTrainingAppointmentStatus(status)}
        </Chip>
      );
    case TrainingAppointmentStatus.COMPLETED:
      return (
        <Chip color="success">
          {translateTrainingAppointmentStatus(status)}
        </Chip>
      );
    case TrainingAppointmentStatus.CANCELLED:
      return (
        <Chip color="danger">{translateTrainingAppointmentStatus(status)}</Chip>
      );
    case TrainingAppointmentStatus.FAILED:
      return (
        <Chip color="danger">{translateTrainingAppointmentStatus(status)}</Chip>
      );
    case TrainingAppointmentStatus.PASSED:
      return (
        <Chip color="success">
          {translateTrainingAppointmentStatus(status)}
        </Chip>
      );
    default:
      return (
        <Chip color="default">
          {translateTrainingAppointmentStatus(status)}
        </Chip>
      );
  }
}
