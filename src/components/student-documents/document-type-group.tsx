'use client';

import React from 'react';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { TStudentDocument } from '@/types/document-templates';
import { useTranslations } from 'next-intl';
import DocumentCard from './document-card';

interface DocumentTypeGroupProps {
  documentType: string;
  documents: TStudentDocument[];
  onViewDocument: (document: TStudentDocument) => void;
  onDownloadDocument: (document: TStudentDocument) => void;
  onSignDocument?: (document: TStudentDocument) => void;
}

const DocumentTypeGroup: React.FC<DocumentTypeGroupProps> = ({
  documentType,
  documents,
  onViewDocument,
  onDownloadDocument,
  onSignDocument,
}) => {
  const t = useTranslations('common');

  // Get translated document type label with fallback to formatted raw value
  const getDocumentTypeLabel = (type: string): string => {
    try {
      // Try to get translation for the document type
      const translated = t(`documentTypes.${type}` as any);
      // If translation exists and is not the key itself, return it
      if (translated && !translated.includes(`documentTypes.${type}`)) {
        return translated;
      }
    } catch {
      // Translation not found, use fallback
    }
    // Fallback: format the raw type for display (replace underscores with spaces, title case)
    return type
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };
  // Sort documents: those requiring signature first
  const sortedDocuments = React.useMemo(() => {
    return [...documents].sort((a, b) => {
      const aRequired =
        a.required_signatures_count ?? (a.signature_required ? 1 : 0);
      const aCompleted =
        a.completed_signatures_count ??
        (a.status === 'SIGNED' ? aRequired : 0);
      const aRequiresSignature = aRequired > 0 && aCompleted < aRequired;

      const bRequired =
        b.required_signatures_count ?? (b.signature_required ? 1 : 0);
      const bCompleted =
        b.completed_signatures_count ??
        (b.status === 'SIGNED' ? bRequired : 0);
      const bRequiresSignature = bRequired > 0 && bCompleted < bRequired;

      // Documents requiring signature come first
      if (aRequiresSignature && !bRequiresSignature) return -1;
      if (!aRequiresSignature && bRequiresSignature) return 1;

      // Otherwise maintain original order
      return 0;
    });
  }, [documents]);

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <IoDocumentTextOutline className="h-5 w-5 text-gray-500" />
        <Text className="font-semibold text-gray-900">
          {getDocumentTypeLabel(documentType)}
        </Text>
        <Badge color="secondary" variant="flat" size="sm">
          {documents.length}
        </Badge>
      </div>
      <div className="space-y-2">
        {sortedDocuments.map((document) => (
          <DocumentCard
            key={document.id}
            document={document}
            onView={onViewDocument}
            onDownload={onDownloadDocument}
            onSign={onSignDocument}
          />
        ))}
      </div>
    </div>
  );
};

export default DocumentTypeGroup;
