'use client';

import { useState } from 'react';
import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { routes } from '@/config/routes';
import { DocumentTemplateFilters } from '@/types/document-templates';
import DocumentTemplateTable from './document-templates/table';
import { useAuth } from '@/hooks/use-auth';
import { useCommonTranslation } from '@/hooks/use-translation';
import HorizontalFormBlockWrapper from './horiozontal-block';

interface DocumentTemplateViewProps {
  className?: string;
}

const DocumentTemplatesView = ({ className }: DocumentTemplateViewProps) => {
  const [filters] = useState<DocumentTemplateFilters>({});
  const { can } = useAuth();
  const { t } = useCommonTranslation();

  const canCreate = can.createDocumentTemplate();

  return (
    <div className={`@container ${className || ''}`}>
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('table.documentTemplates.title')}
        description={t('table.documentTemplates.description')}
        descriptionClassName="max-w-[500px]"
        className="border-0 pb-20"
      >
        {canCreate && (
          <div className="col-span-2 flex justify-end gap-4">
            <Link href={routes.fsManager.finSuite.documents.create}>
              <Button type="button" color="primary">
                <PiPlusBold className="me-1.5 h-4 w-4" />
                {t('table.documentTemplates.addTemplate')}
              </Button>
            </Link>
          </div>
        )}
      </HorizontalFormBlockWrapper>
      <div>
        <DocumentTemplateTable
          className="w-full @xs:col-span-full"
          filters={filters}
        />
      </div>
    </div>
  );
};

export default DocumentTemplatesView;
