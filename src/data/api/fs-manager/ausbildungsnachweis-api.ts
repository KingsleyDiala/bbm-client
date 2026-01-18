import ausbildungsnachweisHelper from "../helper/fahrschule/ausbildungsnachweis";
import type { AxiosResponse } from "axios";
import type {
  TGenerateAusbildungsnachweisParams,
  TSendAusbildungsnachweisParams,
  TAusbildungsnachweisClassesResponse,
  TAusbildungsnachweisDataResponse,
  TAusbildungsnachweisPreviewResponse,
  TSendAusbildungsnachweisResponse,
} from "@/types/ausbildungsnachweis";

/**
 * Get available license classes for generating training records
 * Returns classes the student is enrolled in
 */
const getClasses = (
  studentId: string,
  branchId: string
): Promise<AxiosResponse<TAusbildungsnachweisClassesResponse>> => {
  return ausbildungsnachweisHelper.getClasses(studentId, branchId);
};

/**
 * Get student's training data for preview
 * Returns progress, lessons, and exams
 */
const getData = (
  studentId: string,
  classId: string,
  branchId: string
): Promise<AxiosResponse<TAusbildungsnachweisDataResponse>> => {
  return ausbildungsnachweisHelper.getData(studentId, classId, branchId);
};

/**
 * Generate and download ausbildungsnachweis PDF
 * Downloads the PDF file directly
 */
const generatePDF = (
  studentId: string,
  params: TGenerateAusbildungsnachweisParams
): Promise<AxiosResponse<Blob>> => {
  return ausbildungsnachweisHelper.generatePDF(studentId, params);
};

/**
 * Helper function to download the generated PDF
 * Creates a blob URL and triggers download
 */
const downloadPDF = async (
  studentId: string,
  params: TGenerateAusbildungsnachweisParams,
  studentName?: string
): Promise<void> => {
  const response = await generatePDF(studentId, params);

  // Get filename from Content-Disposition header or generate one
  const contentDisposition = response.headers["content-disposition"];
  let filename = `Ausbildungsnachweis_${studentName || studentId}.pdf`;

  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
    if (filenameMatch) {
      filename = filenameMatch[1];
    }
  }

  // Create blob URL and trigger download
  const blob = new Blob([response.data], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Generate ausbildungsnachweis preview (returns base64 for iframe display)
 */
const previewPDF = (
  studentId: string,
  params: TGenerateAusbildungsnachweisParams
): Promise<AxiosResponse<TAusbildungsnachweisPreviewResponse>> => {
  return ausbildungsnachweisHelper.previewPDF(studentId, params);
};

/**
 * Send ausbildungsnachweis via email
 */
const sendEmail = (
  studentId: string,
  params: TSendAusbildungsnachweisParams
): Promise<AxiosResponse<TSendAusbildungsnachweisResponse>> => {
  return ausbildungsnachweisHelper.sendEmail(studentId, params);
};

/**
 * Helper to download PDF from base64 data
 */
const downloadFromBase64 = (base64: string, filename: string): void => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: "application/pdf" });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Helper to print PDF from base64 data (opens in new tab for printing)
 */
const printFromBase64 = (base64: string): void => {
  // Convert base64 to blob (same-origin) to avoid cross-origin iframe restrictions
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: "application/pdf" });
  const blobUrl = window.URL.createObjectURL(blob);

  // Create a hidden iframe with blob URL (same-origin, so we can access contentWindow)
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  iframe.src = blobUrl;

  document.body.appendChild(iframe);

  // Wait for iframe to load then print
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      // Remove iframe and revoke blob URL after print dialog closes
      setTimeout(() => {
        document.body.removeChild(iframe);
        window.URL.revokeObjectURL(blobUrl);
      }, 1000);
    }, 250);
  };
};

const ausbildungsnachweisApi = {
  getClasses,
  getData,
  generatePDF,
  downloadPDF,
  previewPDF,
  sendEmail,
  downloadFromBase64,
  printFromBase64,
};

export default ausbildungsnachweisApi;
