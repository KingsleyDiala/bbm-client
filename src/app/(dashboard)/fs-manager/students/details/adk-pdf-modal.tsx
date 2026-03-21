'use client';

import React, { useState, useEffect } from 'react';
import { Title, Text } from '@/components/ui/text';
import { Button } from 'rizzui';
import { TStudent } from 'store/fs-manager/types';
import { PiFilePdfBold, PiGraduationCap } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import adkApi from '@/data/api/fs-manager/adk-api';
import cn from '@/utils/class-names';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface AdkPdfModalProps {
  student: TStudent;
  onClose?: VoidFunction;
}

const AdkPdfModal = ({ student, onClose }: AdkPdfModalProps) => {
  const { t: tCommon } = useCommonTranslation();
  const { showError } = useFeedbackModal();

  const classes = (student.classes ?? []).filter((c: any) => !c.deleted_at);

  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Auto-select when there's only one class
  useEffect(() => {
    if (classes.length === 1) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes.length]);

  const handleDownload = async () => {
    if (!selectedClassId) return;
    setIsDownloading(true);
    try {
      const blob = await adkApi.getAdkPdf(
        student.id,
        selectedClassId,
        (student ).branch_id
      );
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err: any) {
      showError(
        err?.response?.data?.message ||
          err?.message ||
          tCommon('adk.pdf.error' ),
        { title: tCommon('error') }
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="m-auto w-full max-w-xl p-1">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <PiFilePdfBold className="h-6 w-6 text-primary" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {tCommon('adk.pdf.title' )}
          </Title>
          <Text className="text-sm text-gray-500">
            {student.first_name} {student.last_name}
          </Text>
        </div>
      </div>

      <Text className="mb-4 text-gray-600">
        {tCommon('adk.pdf.description' )}
      </Text>

      {/* Class Selection */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {tCommon('ausbildungsnachweis.selectClass')}
        </label>

        {classes.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
            <Text className="text-gray-600">
              {tCommon('ausbildungsnachweis.noClasses')}
            </Text>
          </div>
        ) : (
          <div className="space-y-2 rounded-lg border border-gray-200 p-2">
            {classes.map((cls: any) => {
              const isSelected = selectedClassId === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClassId(cls.id)}
                  className={cn(
                    'w-full rounded-lg border p-4 text-left transition-all',
                    isSelected
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full',
                          isSelected ? 'bg-primary/10' : 'bg-gray-100'
                        )}
                      >
                        <PiGraduationCap
                          className={cn(
                            'h-5 w-5',
                            isSelected ? 'text-primary' : 'text-gray-500'
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          'text-lg font-semibold',
                          isSelected ? 'text-primary' : 'text-gray-900'
                        )}
                      >
                        {tCommon('ausbildungsnachweis.class')} {cls.name}
                      </span>
                    </div>
                    {isSelected && (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-gray-0">
                        <svg
                          className="h-3 w-3"
                          fill="currentColor"
                          viewBox="0 0 12 12"
                        >
                          <path d="M10.28 2.28L4 8.56l-2.28-2.28a.75.75 0 10-1.06 1.06l2.81 2.81a.75.75 0 001.06 0l6.84-6.84a.75.75 0 00-1.06-1.06z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isDownloading}>
          {tCommon('cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleDownload}
          isLoading={isDownloading}
          disabled={isDownloading || !selectedClassId}
          className="flex items-center gap-2"
        >
          {!isDownloading && <PiFilePdfBold className="h-4 w-4" />}
          {isDownloading
            ? tCommon('adk.pdf.downloading' )
            : tCommon('adk.pdf.download' )}
        </Button>
      </div>
    </div>
  );
};

export default AdkPdfModal;
