import React from 'react';
import { Title } from '@/components/ui/text';
import { Button } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import { createSafeMarkup } from '@/utils/sanitize-html';
import { useCommonTranslation } from '@/hooks/use-translation';

interface AdditionalInfoModalProps {
  onClose: () => void;
  name: string;
  sections: Array<{
    label: string;
    content: string;
  }>;
}

const AdditionalInfoModal: React.FC<AdditionalInfoModalProps> = ({
  onClose,
  name,
  sections,
}) => {
  const { t } = useCommonTranslation();

  const hasContent = sections.some((s) => s.content && s.content.trim());

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <Title as="h4" className="text-lg font-semibold">
          {t('forms.labels.additionalInfoTitle')} — {name}
        </Title>
        <Button
          variant="text"
          onClick={onClose}
          className="h-auto p-0 text-gray-500 hover:text-gray-700"
        >
          <PiXBold className="h-5 w-5" />
        </Button>
      </div>

      {hasContent ? (
        <div className="flex flex-col gap-6">
          {sections.map((section, index) => {
            if (!section.content || !section.content.trim()) return null;
            return (
              <div key={index}>
                <h5 className="mb-2 text-sm font-bold text-gray-900">
                  {section.label}
                </h5>
                <div
                  className="prose prose-sm max-w-none break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-4"
                  dangerouslySetInnerHTML={createSafeMarkup(section.content)}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          {t('forms.labels.noAdditionalInfo')}
        </p>
      )}
    </div>
  );
};

export default AdditionalInfoModal;
