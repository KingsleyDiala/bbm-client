// =============================================================================
// Excuse Letter Types
// =============================================================================

/**
 * Appointment type for excuse letters
 */
export type ExcuseLetterAppointmentType = "training_appointment" | "lesson";

/**
 * Parameters for generating an excuse letter PDF
 */
export type TGenerateExcuseLetterParams = {
  appointmentType: ExcuseLetterAppointmentType;
  appointmentId: string;
  recipient?: string;
  branchId: string;
};

/**
 * Training appointment available for excuse letter
 */
export type TExcuseLetterTrainingAppointment = {
  id: string;
  type: string;
  typeLabel: string;
  start: string;
  end: string;
  instructorName?: string;
};

/**
 * Lesson available for excuse letter
 */
export type TExcuseLetterLesson = {
  id: string;
  type: string;
  typeLabel: string;
  start: string;
  end: string;
  instructorName?: string;
  courseName?: string;
};

/**
 * Response for getting available appointments for excuse letter
 */
export type TExcuseLetterAppointmentsResponse = {
  success: boolean;
  data: {
    trainingAppointments: TExcuseLetterTrainingAppointment[];
    lessons: TExcuseLetterLesson[];
  };
};

/**
 * Parameters for sending excuse letter via email
 */
export type TSendExcuseLetterParams = TGenerateExcuseLetterParams & {
  recipientEmail: string;
};

/**
 * Response for excuse letter preview
 */
export type TExcuseLetterPreviewResponse = {
  success: boolean;
  data: {
    base64: string;
    filename: string;
  };
};

/**
 * Response for sending excuse letter via email
 */
export type TSendExcuseLetterResponse = {
  success: boolean;
  message: string;
  data: {
    messageId?: string;
  };
};
