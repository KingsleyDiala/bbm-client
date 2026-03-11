import { accountApi } from '@/utils/api-core';

// ============ Types ============

export type GrundstoffStatus = {
  completedTopics: number[];
  completedCount: number;
  requiredCount: number;
  isComplete: boolean;
  missingTopics: Array<{ topicNumber: number; name: string }>;
};

export type TheoryEligibility = {
  eligible: boolean;
  reasons: string[];
  grundstoffComplete: boolean;
  zusatzstoffComplete: boolean;
  grundstoffProgress: { completed: number; required: number };
  zusatzstoffProgress: { completed: number; required: number };
};

export type PracticalEligibility = {
  eligible: boolean;
  reasons: string[];
  theoryComplete: boolean;
  practicalComplete: boolean;
  specialDrivesComplete: boolean;
  progress: Record<string, { completed: number; required: number }>;
};

export type RegulatoryStatus = {
  grundstoff: GrundstoffStatus;
  theoryEligibility: TheoryEligibility;
  practicalEligibility: PracticalEligibility;
};

export type ClassInclusions = {
  className: string;
  includes: string[];
  includedBy: string[];
};

export type B197Status = {
  manualTransmissionComplete: boolean;
  competencyTestComplete: boolean;
  schaltkompetenzComplete: boolean;
  manualTransmissionProgress: { completed: number; required: number };
  competencyTestProgress: { completed: number; required: number };
  canTakeCompetencyTest: boolean;
  reasons: string[];
};

export type DClassRequirements = {
  prerequisiteClass: string | null;
  theory: { grundstoff: number; zusatzstoff: number };
  specialDrives: { rural: number; highway: number; night: number };
};

export type TrainingCompletion = {
  allComplete: boolean;
  theoryComplete: boolean;
  practicalComplete: boolean;
  specialDrivesComplete: boolean;
  b197Complete: boolean | null;
  className: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

// ============ API ============

const regulatoryApi = {
  /**
   * Get Grundstoff completion status for a student's class
   */
  getGrundstoffStatus: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<GrundstoffStatus>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${classId}/grundstoff-status`
    );
    return response.data as ApiResponse<GrundstoffStatus>;
  },

  /**
   * Check theory exam eligibility
   */
  getTheoryEligibility: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<TheoryEligibility>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${classId}/theory-eligibility`
    );
    return response.data as ApiResponse<TheoryEligibility>;
  },

  /**
   * Check practical exam eligibility
   */
  getPracticalEligibility: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<PracticalEligibility>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${classId}/practical-eligibility`
    );
    return response.data as ApiResponse<PracticalEligibility>;
  },

  /**
   * Get consolidated regulatory status (grundstoff + theory + practical eligibility)
   */
  getRegulatoryStatus: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<RegulatoryStatus>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${classId}/regulatory-status`
    );
    return response.data as ApiResponse<RegulatoryStatus>;
  },

  /**
   * Get class inclusion rules per §6 FeV
   */
  getClassInclusions: async (
    className: string
  ): Promise<ApiResponse<ClassInclusions>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/classes/${className}/inclusions`
    );
    return response.data as ApiResponse<ClassInclusions>;
  },

  /**
   * Get B197 manual transmission (Schaltkompetenz) status
   */
  getB197Status: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<B197Status>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${classId}/b197-status`
    );
    return response.data as ApiResponse<B197Status>;
  },

  /**
   * Get dynamic D-class requirements based on prerequisite license
   */
  getDClassRequirements: async (
    studentId: string,
    className: string
  ): Promise<ApiResponse<DClassRequirements>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${className}/d-class-requirements`
    );
    return response.data as ApiResponse<DClassRequirements>;
  },

  /**
   * Check if all training requirements are complete
   */
  getTrainingCompletion: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<TrainingCompletion>> => {
    const response = await accountApi.get(
      `/fahrschule/regulatory/students/${studentId}/classes/${classId}/training-completion`
    );
    return response.data as ApiResponse<TrainingCompletion>;
  },
};

export default regulatoryApi;
