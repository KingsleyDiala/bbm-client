'use client';

import React from 'react';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { TStudentDocument } from '@/types/document-templates';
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
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <IoDocumentTextOutline className="h-5 w-5 text-gray-500" />
        <Text className="font-semibold text-gray-900">{documentType}</Text>
        <Badge color="secondary" variant="flat" size="sm">
          {documents.length}
        </Badge>
      </div>
      <div className="space-y-2">
        {documents.map((document) => (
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
