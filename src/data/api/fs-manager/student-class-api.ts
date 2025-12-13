import { accountApi } from '@/utils/api-core';

// Types matching backend response schemas

// Training progress as returned by backend
export type TrainingProgress = {
  id: string;
  class_id: string;
  type: string; // e.g., "THEORY", "PRACTICE", "SPECIAL"
  mandatory_hours: number;
  completed_hours: number;
};

// Class with training progress as returned by GET endpoint
export type StudentClassWithProgress = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  is_active: boolean;
  training_progress: TrainingProgress[];
};

// GET /students/:id/classes response
export type GetStudentClassesResponse = {
  success: boolean;
  data: {
    studentId: string;
    studentName: string;
    classes: StudentClassWithProgress[];
  };
};

export type AssignClassesPayload = {
  classIds: string[];
  generateDocuments?: boolean;
  reason?: string;
};

export type RemoveClassPayload = {
  archiveDocuments?: boolean;
  reason?: string;
};

// POST /students/:id/classes response
export type ClassAssignmentResponse = {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    studentId: string;
    assignedClasses: string[];
    trainingProgressCreated: number;
    documentsGenerated: number;
    documentsFailed: number;
    warnings: string[];
  };
};

// DELETE /students/:id/classes/:classId response
export type ClassRemovalResponse = {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    studentId: string;
    removedClassId: string;
    trainingProgressArchived: number;
    documentsArchived: number;
    warnings: string[];
  };
};

// Error response
export type ClassApiErrorResponse = {
  success: false;
  message: string;
  error?: string;
};

const studentClassApi = {
  /**
   * Get all classes assigned to a student with training progress
   */
  getStudentClasses: async (
    studentId: string
  ): Promise<GetStudentClassesResponse> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/classes`
    );
    return response.data as GetStudentClassesResponse;
  },

  /**
   * Assign one or more classes to a student
   */
  assignClasses: async (
    studentId: string,
    payload: AssignClassesPayload
  ): Promise<ClassAssignmentResponse> => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/classes`,
      payload
    );
    return response.data as ClassAssignmentResponse;
  },

  /**
   * Remove a specific class from a student
   */
  removeClass: async (
    studentId: string,
    classId: string,
    payload?: RemoveClassPayload
  ): Promise<ClassRemovalResponse> => {
    const response = await accountApi.delete(
      `/fahrschule/students/${studentId}/classes/${classId}`,
      { data: payload }
    );
    return response.data as ClassRemovalResponse;
  },
};

export default studentClassApi;
