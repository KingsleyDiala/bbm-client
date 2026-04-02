import {
  TrainingAppointmentStatus,
  TTrainingAppointment,
} from 'store/fs-manager/types';
import { CalendarEvent } from '@/types';
import { format, parseISO, isFuture } from 'date-fns';
import type { PendingBookingRequest } from '@/data/api/fs-manager/training-appointments';

export function createCalendarEvent(
  appointment: TTrainingAppointment
): CalendarEvent {
  return {
    status: appointment.status as TrainingAppointmentStatus,
    start: new Date(appointment.start),
    ...(appointment.class && { class: appointment.class }),
    end: new Date(appointment.end),
    title: appointment.type,
    allDay: false,
    id: appointment.id,
    product: appointment.product,
    description: `${appointment.type} mit ${appointment.student.first_name} ${
      appointment.student.last_name
    } um ${format(parseISO(appointment.start), 'HH:mm')} Uhr.`,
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
    // Payment & financial info
    isCharged: appointment.is_charged,
    isPaid: appointment.is_paid,
    isRefunded: appointment.is_payment_refunded,
    price: appointment.price != null ? Number(appointment.price) : null,
    // Notes
    instructorNotes: appointment.instructor_notes || null,
    notes: appointment.notes || null,
    // Vehicle mileage
    vehicleMileage: appointment.vehicle_mileage || null,
    // Units
    units: appointment.units ? Number(appointment.units) : undefined,
    // Cancellation info
    cancellationReason: appointment.cancellation_reason,
  };
}

/**
 * Create a calendar event from a pending booking request
 * These are displayed differently (striped pattern, yellow color) to distinguish
 * them from confirmed appointments
 */
export function createPendingRequestEvent(
  request: PendingBookingRequest
): CalendarEvent {
  const studentName = request.student
    ? `${request.student.first_name} ${request.student.last_name}`
    : 'Unbekannter Fahrschüler';

  const lessonType =
    request.product?.name || request.lesson_type || 'Fahrstunde';

  // Determine initiative source label
  const initiatorLabel =
    request.initiated_by === 'STUDENT'
      ? 'Anfrage vom Schüler'
      : request.initiated_by === 'ADMIN'
      ? 'Anfrage vom Admin'
      : 'Angebot';

  return {
    id: `pending-${request.id}`,
    start: new Date(request.requested_start),
    end: new Date(request.requested_end),
    title: `⏳ ${lessonType}`,
    allDay: false,
    description: `${initiatorLabel}: ${lessonType} mit ${studentName}`,
    participants: [studentName],
    isDraggable: false,
    isResizable: false,
    instructorId: request.instructor_id,
    student_id: request.student_id,
    vehicle_id: request.vehicle_id,
    status: TrainingAppointmentStatus.PENDING,
    isPendingRequest: true,
    initiatedBy: request.initiated_by,
    ...(request.student && { student: request.student as any }),
    ...(request.product && { product: request.product as any }),
  };
}
