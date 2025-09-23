'use client';

import { Button } from '@/components/ui/button';
import { Title } from '@/components/ui/text';
import { PiXBold } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';

interface CreateDocumentTemplateHeaderProps {
  onClose: () => void;
  mode?: 'create' | 'edit';
}

export default function CreateDocumentTemplateHeader({
  onClose,
  mode = 'create',
}: CreateDocumentTemplateHeaderProps) {
  const { t } = useCommonTranslation();

  const titleKey =
    mode === 'edit'
      ? 'table.documentTemplates.editTemplate'
      : 'table.documentTemplates.form.createTemplate';

  return (
    <div className="flex w-full items-center justify-between">
      <Title as="h3" className=" font-semibold text-gray-900">
        {t(titleKey)}
      </Title>
      <Button
        variant="text"
        onClick={onClose}
        className="!p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <PiXBold className="h-5 w-5" />
      </Button>
    </div>
  );
}
