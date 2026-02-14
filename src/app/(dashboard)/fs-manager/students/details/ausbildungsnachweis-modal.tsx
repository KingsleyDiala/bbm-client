'use client';

import React, { useState, useEffect } from 'react';
import { Title, Text } from '@/components/ui/text';
import { Button, Loader } from 'rizzui';
import { TStudent } from 'store/fs-manager/types';
import { PiCertificate, PiGraduationCap } from 'react-icons/pi';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import ausbildungsnachweisApi from '@/data/api/fs-manager/ausbildungsnachweis-api';
import cn from '@/utils/class-names';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AusbildungsnachweisPreviewModal from './ausbildungsnachweis-preview-modal';
import type { TAusbildungsnachweisClass } from '@/types/ausbildungsnachweis';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface AusbildungsnachweisModalProps {
  student: TStudent;
  onClose?: VoidFunction;
  closeModal?: VoidFunction;
  preSelectedClassId?: string;
}

const AusbildungsnachweisModal = ({
  student,
  onClose,
  closeModal,
  preSelectedClassId,
}: AusbildungsnachweisModalProps): JSX.Element => {
  const handleClose = onClose || closeModal || (() => {});
  const { t: tCommon } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const branchId = student.branch_id;
  const { openModal: openStackedModal, closeModal: closeStackedModal } =
    useStackedModal();

  const [selectedClassId, setSelectedClassId] = useState<string | null>(
    preSelectedClassId || null
  );

  // Fetch available license classes for the student
  const {
    data: classesData,
    isLoading: isLoadingClasses,
    error: classesError,
  } = useQuery({
    queryKey: ['ausbildungsnachweis-classes', student.id, branchId],
    queryFn: async () => {
      if (!branchId) throw new Error('No branch selected');
      const response = await ausbildungsnachweisApi.getClasses(
        student.id,
        branchId
      );
      return response.data.data;
    },
    enabled: !!student.id && !!branchId,
  });

  // Auto-select first class or pre-selected class when data loads
  useEffect(() => {
    if (!classesData || classesData.length === 0) return;

    if (preSelectedClassId) {
      const matchingClass = classesData.find(
        (c) => c.id === preSelectedClassId
      );
      if (matchingClass) {
        setSelectedClassId(matchingClass.id);
      }
    } else if (classesData.length === 1) {
      // Auto-select if only one class
      setSelectedClassId(classesData[0].id);
    }
  }, [classesData, preSelectedClassId]);

  // Generate preview mutation
  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!selectedClassId || !branchId) {
        throw new Error('No class selected');
      }

      const params = {
        classId: selectedClassId,
        branchId: branchId,
      };

      const response = await ausbildungsnachweisApi.previewPDF(
        student.id,
        params
      );
      return { previewData: response.data.data, params };
    },
    onSuccess: ({ previewData, params }) => {
      // Open preview modal with the generated PDF
      openStackedModal(
        <AusbildungsnachweisPreviewModal
          studentId={student.id}
          studentName={`${student.first_name} ${student.last_name}`}
          studentEmail={student.email}
          params={params}
          previewData={previewData}
          closeModal={closeStackedModal}
        />,
        {
          className: 'max-w-[1400px]',
        }
      );
    },
    onError: (err: any) => {
      showError(
        err?.response?.data?.message ||
          err?.message ||
          tCommon('ausbildungsnachweis.error'),
        { title: tCommon('error') }
      );
    },
  });

  const handleGenerate = () => {
    if (!selectedClassId) {
      showError(tCommon('ausbildungsnachweis.selectClassFirst'), {
        title: tCommon('error'),
      });
      return;
    }
    generateMutation.mutate();
  };

  const classes = classesData || [];
  const hasClasses = classes.length > 0;

  const renderClassCard = (licenseClass: TAusbildungsnachweisClass) => {
    const isSelected = selectedClassId === licenseClass.id;

    return (
      <button
        key={licenseClass.id}
        type="button"
        onClick={() => setSelectedClassId(licenseClass.id)}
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
            <div>
              <span
                className={cn(
                  'text-lg font-semibold',
                  isSelected ? 'text-primary' : 'text-gray-900'
                )}
              >
                {tCommon('ausbildungsnachweis.class')} {licenseClass.name}
              </span>
            </div>
          </div>
          {isSelected && (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-gray-0">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 12 12">
                <path d="M10.28 2.28L4 8.56l-2.28-2.28a.75.75 0 10-1.06 1.06l2.81 2.81a.75.75 0 001.06 0l6.84-6.84a.75.75 0 00-1.06-1.06z" />
              </svg>
            </div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="m-auto w-full max-w-xl p-1">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <PiCertificate className="h-6 w-6 text-primary" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {tCommon('ausbildungsnachweis.title')}
          </Title>
          <Text className="text-sm text-gray-500">
            {student.first_name} {student.last_name}
          </Text>
        </div>
      </div>

      <Text className="mb-4 text-gray-600">
        {tCommon('ausbildungsnachweis.description')}
      </Text>

      {/* Class Selection */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {tCommon('ausbildungsnachweis.selectClass')}
        </label>

        {isLoadingClasses ? (
          <div className="flex items-center justify-center py-8">
            <Loader size="lg" />
          </div>
        ) : classesError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-700">
            {tCommon('errors.loadFailed')}
          </div>
        ) : !hasClasses ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
            <Text className="text-gray-600">
              {tCommon('ausbildungsnachweis.noClasses')}
            </Text>
          </div>
        ) : (
          <div className="space-y-2 rounded-lg border border-gray-200 p-2">
            {classes.map((licenseClass) => renderClassCard(licenseClass))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={handleClose}
          disabled={generateMutation.isPending}
        >
          {tCommon('cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleGenerate}
          isLoading={generateMutation.isPending}
          disabled={generateMutation.isPending || !selectedClassId}
        >
          {generateMutation.isPending
            ? tCommon('ausbildungsnachweis.generatingPreview')
            : tCommon('ausbildungsnachweis.showPreview')}
        </Button>
      </div>
    </div>
  );
};

export default AusbildungsnachweisModal;
