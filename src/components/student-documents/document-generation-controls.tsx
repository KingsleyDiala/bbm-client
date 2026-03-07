'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { PiGearSixBold } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

interface DocumentGenerationControlsProps {
  isGenerating: boolean;
  onOpenGenerationModal: () => void;
}

const DocumentGenerationControls: React.FC<DocumentGenerationControlsProps> = ({
  isGenerating,
  onOpenGenerationModal,
}) => {
  const t = useTranslations('forms');

  // RBAC: Check if user has permission to update students (required for document generation)
  const { canUpdate } = useEntityPermissions('students');

  // RBAC: Don't show generation controls if user doesn't have update permission
  if (!canUpdate) {
    return null;
  }

  return (
    <Button
      color="primary"
      onClick={onOpenGenerationModal}
      isLoading={isGenerating}
      disabled={isGenerating}
      className="flex items-center gap-2"
    >
      <PiGearSixBold className="h-4 w-4" />
      {isGenerating
        ? t('studentDocuments.generating')
        : t('studentDocuments.generateDocuments')}
    </Button>
  );
};

export default DocumentGenerationControls;
