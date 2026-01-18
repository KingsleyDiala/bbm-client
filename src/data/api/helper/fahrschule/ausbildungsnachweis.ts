import { accountApi } from "@/utils/api-core";
import type { AxiosResponse } from "axios";
import type {
  TGenerateAusbildungsnachweisParams,
  TSendAusbildungsnachweisParams,
  TAusbildungsnachweisClassesResponse,
  TAusbildungsnachweisDataResponse,
  TAusbildungsnachweisPreviewResponse,
  TSendAusbildungsnachweisResponse,
} from "@/types/ausbildungsnachweis";
import apiClient from "@/lib/api-client";

/**
 * Ausbildungsnachweis (Training Record) API Helper
 * Handles training record document generation for transfer students
 */
const ausbildungsnachweisHelper = {
  /**
   * Get available license classes for a student
   * Returns classes the student is enrolled in
   */
  getClasses: async (
    studentId: string,
    branchId: string
  ): Promise<AxiosResponse<TAusbildungsnachweisClassesResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/ausbildungsnachweis/classes`,
      { branchId }
    );
    return response;
  },

  /**
   * Get student's training data for a specific license class
   * Returns progress, lessons, and exams data
   */
  getData: async (
    studentId: string,
    classId: string,
    branchId: string
  ): Promise<AxiosResponse<TAusbildungsnachweisDataResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/ausbildungsnachweis/data`,
      { classId, branchId }
    );
    return response;
  },

  /**
   * Generate and download ausbildungsnachweis PDF
   * Returns PDF blob for download
   */
  generatePDF: async (
    studentId: string,
    params: TGenerateAusbildungsnachweisParams
  ): Promise<AxiosResponse<Blob>> => {
    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/ausbildungsnachweis`,
      params,
      {
        responseType: "blob",
      }
    );
    return response;
  },

  /**
   * Generate ausbildungsnachweis preview (returns base64)
   */
  previewPDF: async (
    studentId: string,
    params: TGenerateAusbildungsnachweisParams
  ): Promise<AxiosResponse<TAusbildungsnachweisPreviewResponse>> => {
    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/ausbildungsnachweis/preview`,
      params
    );
    return response;
  },

  /**
   * Send ausbildungsnachweis via email
   */
  sendEmail: async (
    studentId: string,
    params: TSendAusbildungsnachweisParams
  ): Promise<AxiosResponse<TSendAusbildungsnachweisResponse>> => {
    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/ausbildungsnachweis/send`,
      params
    );
    return response;
  },
};

export default ausbildungsnachweisHelper;
