'use client';

import { Button } from '@/components/ui/button';
import { useCommonTranslation } from '@/hooks/use-translation';

interface CreateDocumentTemplateFooterProps {
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isFormValid: boolean; // This should be true when form is both valid AND dirty
}

export default function CreateDocumentTemplateFooter({
  onClose,
  onSubmit,
  isSubmitting,
  isFormValid,
}: CreateDocumentTemplateFooterProps) {
  const { t } = useCommonTranslation();

  return (
    <div className="flex w-full items-center justify-end gap-4 px-6 pb-3">
      <Button
        variant="outline"
        onClick={onClose}
        disabled={isSubmitting}
        className="min-w-[100px]"
      >
        {t('table.documentTemplates.form.cancel')}
      </Button>
      <Button
        type="button"
        color="primary"
        onClick={onSubmit}
        disabled={isSubmitting || !isFormValid}
        isLoading={isSubmitting}
        className="min-w-[120px]"
      >
        {isSubmitting
          ? t('table.documentTemplates.form.creating')
          : t('table.documentTemplates.form.createButton')}
      </Button>
    </div>
  );
}
