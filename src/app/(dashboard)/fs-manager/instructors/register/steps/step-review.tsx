'use client';

import { useFormContext } from 'react-hook-form';
import { useTranslations, useLocale } from 'next-intl';
import cn from '@/utils/class-names';
import type {
  FullInstructorSchemaType,
  InstructorRegistrationStep,
} from '../types';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { PiPencilSimple, PiUser } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { useMemo, useEffect } from 'react';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { useFormsTranslation } from '@/hooks/use-translation';

interface StepReviewProps {
  className?: string;
  classes: TClass[];
  vehicles: TVehicle[];
  branches?: TBranch[];
  onGoToStep: (step: InstructorRegistrationStep) => void;
  selectedAvatar?: TFile;
  uploadedImage?: File;
}

interface ReviewSectionProps {
  title: string;
  stepIndex: number;
  onEdit: (step: number) => void;
  editLabel: string;
  children: React.ReactNode;
}

function ReviewSection({
  title,
  stepIndex,
  onEdit,
  editLabel,
  children,
}: ReviewSectionProps) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-medium text-gray-900">{title}</h4>
        <Button
          type="button"
          variant="text"
          size="sm"
          onClick={() => onEdit(stepIndex)}
          className="text-primary hover:text-primary-dark"
        >
          <PiPencilSimple className="mr-1 h-4 w-4" />
          {editLabel}
        </Button>
      </div>
      <div className="grid gap-2 text-sm">{children}</div>
    </div>
  );
}

interface ReviewFieldProps {
  label: string;
  value?: string | number | null;
}

function ReviewField({ label, value }: ReviewFieldProps) {
  if (!value) return null;
  return (
    <div className="flex flex-wrap justify-between gap-2">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}

export default function StepReview({
  className,
  classes,
  vehicles,
  branches = [],
  onGoToStep,
  selectedAvatar,
  uploadedImage,
}: StepReviewProps) {
  const t = useTranslations('common.instructorRegistration.steps.review');
  const { t: tForms } = useFormsTranslation();
  const locale = useLocale();
  const { watch } = useFormContext<FullInstructorSchemaType>();

  const formData = watch();

  // Helper to get display names for arrays
  const getMultipleDisplayNames = (
    values: string[] | undefined,
    options: { id: string; name: string }[]
  ): string => {
    if (!values || values.length === 0) return '';
    return values
      .map((v) => options.find((opt) => opt.id === v)?.name || v)
      .join(', ');
  };

  // Format date for display
  const formatDate = (date: Date | null | undefined): string => {
    if (!date) return '';
    try {
      return format(date, 'dd.MM.yyyy', {
        locale: locale === 'de' ? de : enUS,
      });
    } catch {
      return '';
    }
  };

  const handleEdit = (step: number) => {
    onGoToStep(step as InstructorRegistrationStep);
  };

  // Create a stable blob URL for uploaded images (avoids memory leaks)
  const blobUrl = useMemo(
    () => (uploadedImage ? URL.createObjectURL(uploadedImage) : null),
    [uploadedImage]
  );

  // Revoke blob URL on unmount or when it changes
  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  const imagePreview = blobUrl || selectedAvatar?.url || null;

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{t('title')}</h3>
        <p className="mt-1 text-sm text-gray-500">{t('description')}</p>
      </div>

      {/* Review Sections */}
      <div className="space-y-4">
        {/* Photo */}
        <ReviewSection
          title={t('sections.photo')}
          stepIndex={0}
          onEdit={handleEdit}
          editLabel={t('edit')}
        >
          <div className="flex items-center gap-4">
            {imagePreview ? (
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt={t('sections.instructorPhoto')}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                <PiUser className="h-8 w-8 text-gray-400" />
              </div>
            )}
            <span className="text-sm text-gray-500">
              {imagePreview
                ? t('sections.photoUploaded')
                : t('sections.noPhoto')}
            </span>
          </div>
        </ReviewSection>

        {/* Personal Info */}
        <ReviewSection
          title={t('sections.personal')}
          stepIndex={1}
          onEdit={handleEdit}
          editLabel={t('edit')}
        >
          <ReviewField
            label={t('fields.salutation')}
            value={formData.personal?.salutation}
          />
          <ReviewField
            label={t('fields.firstName')}
            value={formData.personal?.first_name}
          />
          <ReviewField
            label={t('fields.lastName')}
            value={formData.personal?.last_name}
          />
          <ReviewField
            label={t('fields.middleName')}
            value={formData.personal?.middle_name}
          />
          <ReviewField
            label={t('fields.email')}
            value={formData.personal?.email}
          />
          <ReviewField
            label={t('fields.telephone')}
            value={formData.personal?.telephone}
          />
          <ReviewField
            label={t('fields.address')}
            value={formData.personal?.address}
          />
          <ReviewField
            label={t('fields.postcode')}
            value={formData.personal?.postcode}
          />
          <ReviewField
            label={t('fields.city')}
            value={formData.personal?.city}
          />
          <ReviewField
            label={t('fields.country')}
            value={formData.personal?.country}
          />
          <ReviewField
            label={t('fields.birthday')}
            value={formatDate(formData.personal?.birthday)}
          />
          <ReviewField
            label={tForms('studentRegistration.labels.language')}
            value={
              formData.personal?.languages?.length
                ? formData.personal.languages
                    .map((code: string) =>
                      tForms(`studentRegistration.options.language.${code}` as any)
                    )
                    .join(', ')
                : undefined
            }
          />
        </ReviewSection>

        {/* Training */}
        <ReviewSection
          title={t('sections.training')}
          stepIndex={2}
          onEdit={handleEdit}
          editLabel={t('edit')}
        >
          <ReviewField
            label={t('fields.classes')}
            value={getMultipleDisplayNames(formData.training?.classes, classes)}
          />
          <ReviewField
            label={t('fields.vehicles')}
            value={getMultipleDisplayNames(
              formData.training?.vehicles,
              vehicles
            )}
          />
          <ReviewField
            label={t('fields.branch')}
            value={
              formData.training?.branch_ids?.length
                ? formData.training.branch_ids
                    .map((id: string) => branches.find((b) => b.id === id)?.name)
                    .filter(Boolean)
                    .join(', ') || undefined
                : undefined
            }
          />
          <ReviewField
            label={t('fields.activeSince')}
            value={formatDate(formData.training?.active_since)}
          />
          <ReviewField
            label={t('fields.activeTill')}
            value={formatDate(formData.training?.active_till)}
          />
          <ReviewField
            label={t('fields.secondaryLocation')}
            value={formData.training?.also_active_at}
          />
          <ReviewField
            label={t('fields.websiteVisible')}
            value={
              formData.training?.website_visible
                ? t('fields.websiteVisibleYes')
                : t('fields.websiteVisibleNo')
            }
          />
          {formData.training?.additional_info && (
            <div className="col-span-full mt-2">
              <span className="block text-gray-500">{t('sections.notes')}</span>
              <div
                className="prose prose-sm mt-1 max-w-none text-gray-900"
                dangerouslySetInnerHTML={{
                  __html: formData.training.additional_info,
                }}
              />
            </div>
          )}
        </ReviewSection>
      </div>

    </div>
  );
}
