// =============================================================================
// Ausbildungsnachweis (Training Record) Types
// =============================================================================

/**
 * License class info for selection dropdown
 */
export type TAusbildungsnachweisClass = {
  id: string;
  name: string;
};

/**
 * Parameters for generating an ausbildungsnachweis PDF
 */
export type TGenerateAusbildungsnachweisParams = {
  classId: string;
  branchId: string;
};

/**
 * Parameters for sending ausbildungsnachweis via email
 */
export type TSendAusbildungsnachweisParams =
  TGenerateAusbildungsnachweisParams & {
    recipientEmail: string;
    recipientName?: string;
  };

/**
 * Response for getting available license classes
 */
export type TAusbildungsnachweisClassesResponse = {
  success: boolean;
  data: TAusbildungsnachweisClass[];
};

/**
 * Progress item structure
 */
export type TProgressItem = {
  required?: number;
  completed: number;
  remaining?: number;
  status: 'completed' | 'in-progress' | 'not-started';
  status_text: string;
};

/**
 * Theory lesson item
 */
export type TTheoryLessonItem = {
  date: string;
  lesson_number: string;
  topic: string;
  duration: string;
  instructor: string;
  notes: string;
};

/**
 * Practical lesson item
 */
export type TPracticalLessonItem = {
  date: string;
  type: string;
  route: string;
  duration: string;
  instructor: string;
  objectives: string;
  signature: string;
};

/**
 * Exam item
 */
export type TExamItem = {
  type: string;
  date: string;
  examiner: string;
  result: string;
  result_status: string;
  notes: string;
};

/**
 * Full ausbildungsnachweis data structure
 */
export type TAusbildungsnachweisData = {
  student: {
    first_name: string;
    last_name: string;
    birthday: string;
    registration_date: string;
    license_class: string;
  };
  branch: {
    name: string;
    address: string;
    postcode: string;
    city: string;
    phone: string;
    email: string;
  };
  progress: {
    theory_basic_required: number;
    theory_basic_completed: number;
    theory_basic_remaining: number;
    theory_basic_status: string;
    theory_basic_status_text: string;

    theory_additional_required: number;
    theory_additional_completed: number;
    theory_additional_remaining: number;
    theory_additional_status: string;
    theory_additional_status_text: string;

    basic_driving_completed: number;
    basic_driving_status: string;
    basic_driving_status_text: string;

    overland_required: number;
    overland_completed: number;
    overland_remaining: number;
    overland_status: string;
    overland_status_text: string;

    highway_required: number;
    highway_completed: number;
    highway_remaining: number;
    highway_status: string;
    highway_status_text: string;

    night_required: number;
    night_completed: number;
    night_remaining: number;
    night_status: string;
    night_status_text: string;
  };
  theory_lessons: TTheoryLessonItem[];
  practical_lessons: TPracticalLessonItem[];
  exams: TExamItem[];
  notes: {
    general: string;
  };
  document: {
    generated_date: string;
    generated_time: string;
    id: string;
  };
};

/**
 * Response for getting training data
 */
export type TAusbildungsnachweisDataResponse = {
  success: boolean;
  data: TAusbildungsnachweisData;
};

/**
 * Response for ausbildungsnachweis preview
 */
export type TAusbildungsnachweisPreviewResponse = {
  success: boolean;
  data: {
    base64: string;
    filename: string;
  };
};

/**
 * Response for sending ausbildungsnachweis via email
 */
export type TSendAusbildungsnachweisResponse = {
  success: boolean;
  message: string;
  data: {
    messageId?: string;
  };
};
