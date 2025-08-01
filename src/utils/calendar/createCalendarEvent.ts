import { TrainingAppointmentStatus, TTrainingAppointment } from 'store/fs-manager/types';
import { CalendarEvent } from '@/types';
import { format, parseISO, isFuture } from 'date-fns';

export function createCalendarEvent(appointment: TTrainingAppointment): CalendarEvent {
  return {
    status: appointment.status as TrainingAppointmentStatus,
    start: new Date(appointment.start),
    ...(appointment.class && { class: appointment.class }),
    end: new Date(appointment.end),
    title: appointment.type,
    allDay: false,
    id: appointment.id,
    product: appointment.product,
    description: `${appointment.type} mit ${
      appointment.student.first_name
    } ${appointment.student.last_name} um ${format(
      parseISO(appointment.start),
      'HH:mm'
    )} Uhr.`,
    type: appointment.type,
    participants: [
      `${appointment.student.first_name} ${appointment.student.last_name}`,
    ],
    ...(appointment.vehicle && {
      vehicles: [`${appointment.vehicle?.name}`],
    }),
    isDraggable:
      isFuture(parseISO(appointment.start)) &&
      isFuture(parseISO(appointment.end)) &&
      (appointment.status === TrainingAppointmentStatus.PENDING ||
        appointment.status === TrainingAppointmentStatus.PLANNED),
    isResizable:
      isFuture(parseISO(appointment.start)) &&
      isFuture(parseISO(appointment.end)) &&
      (appointment.status === TrainingAppointmentStatus.PENDING ||
        appointment.status === TrainingAppointmentStatus.PLANNED),
    ...(appointment.instructor_id && {
      instructorId: appointment.instructor_id,
      student: appointment.student,
      ...(appointment.instructor && {
        instructor: `${appointment.instructor?.first_name} ${appointment.instructor?.middle_name} ${appointment.instructor?.last_name}`,
      }),
      email_invoice: appointment.email_invoice,
      ...(appointment.vehicle_id && {
        vehicle_id: appointment.vehicle_id,
      }),
      student_id: appointment.student_id,
      created_at: parseISO(appointment.created_at as string),
      ...(appointment.updated_at && {
        updated_at: parseISO(appointment.updated_at),
      }),
    }),
  };
}
