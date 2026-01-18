import { accountApi } from "@/utils/api-core";
import type { AxiosResponse } from "axios";
import type {
  TGenerateExcuseLetterParams,
  TSendExcuseLetterParams,
  TExcuseLetterAppointmentsResponse,
  TExcuseLetterPreviewResponse,
  TSendExcuseLetterResponse,
} from "@/types/excuse-letters";
import apiClient from "@/lib/api-client";

/**
 * Excuse Letter API Helper
 * Handles excuse letter generation and appointment fetching for students
 */
const excuseLettersHelper = {
  /**
   * Get available appointments for generating excuse letters
   * Returns both training appointments and lessons
   */
  getAppointments: async (
    studentId: string,
    branchId: string
  ): Promise<AxiosResponse<TExcuseLetterAppointmentsResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/excuse-letter/appointments`,
      { branchId }
    );
    return response;
  },

  /**
   * Generate and download excuse letter PDF
   * Returns PDF blob for download
   */
  generatePDF: async (
    studentId: string,
    params: TGenerateExcuseLetterParams
  ): Promise<AxiosResponse<Blob>> => {
    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/excuse-letter`,
      params,
      {
        responseType: "blob",
      }
    );
    return response;
  },

  /**
   * Generate excuse letter preview (returns base64)
   */
  previewPDF: async (
    studentId: string,
    params: TGenerateExcuseLetterParams
  ): Promise<AxiosResponse<TExcuseLetterPreviewResponse>> => {
    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/excuse-letter/preview`,
      params
    );
    return response;
  },

  /**
   * Send excuse letter via email
   */
  sendEmail: async (
    studentId: string,
    params: TSendExcuseLetterParams
  ): Promise<AxiosResponse<TSendExcuseLetterResponse>> => {
    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/excuse-letter/send`,
      params
    );
    return response;
  },
};

export default excuseLettersHelper;
