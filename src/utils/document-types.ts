import { useCommonTranslation } from '@/hooks/use-translation';
import { DocumentType, DOCUMENT_TYPES } from '@/types/document-templates';

/**
 * Hook to get translated document types with their API values
 * @returns Array of document types with their translated labels and API values
 */
export const useDocumentTypes = () => {
  const { t } = useCommonTranslation();

  return DOCUMENT_TYPES.map((docType) => ({
    value: docType.value, // This is the exact value sent to the API
    label: t(docType.translationKey as any), // This is the translated display label
  }));
};

/**
 * Get a single translated document type label
 * @param documentType The document type value
 * @param t Translation function
 * @returns Translated label for the document type
 */
export const getDocumentTypeLabel = (
  documentType: DocumentType,
  t: any
): string => {
  const docType = DOCUMENT_TYPES.find((type) => type.value === documentType);
  return docType ? t(docType.translationKey) : documentType;
};

/**
 * Get all document type values (for API usage)
 * @returns Array of document type values exactly as they should be sent to the API
 */
export const getDocumentTypeValues = (): DocumentType[] => {
  return DOCUMENT_TYPES.map((docType) => docType.value);
};
