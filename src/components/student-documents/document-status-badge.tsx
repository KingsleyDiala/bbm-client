'use client';

import React from 'react';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { TStudentDocumentStatus } from '@/types/document-templates';
import type { CommonTranslationFn } from '@/types/i18n';

export function getStatusBadge(
  status: TStudentDocumentStatus,
  t: CommonTranslationFn
) {
  switch (status) {
    case TStudentDocumentStatus.GENERATED:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('studentDocuments.status.generated')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.SIGNED:
      return (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-dark">
            {t('studentDocuments.status.signed')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.COMPLETED:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('studentDocuments.status.completed')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.DRAFT:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('studentDocuments.status.draft')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.ARCHIVED:
      return (
        <div className="flex items-center">
          <Badge color="secondary" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('studentDocuments.status.archived')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.EXPIRED:
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('studentDocuments.status.expired')}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
  }
}
