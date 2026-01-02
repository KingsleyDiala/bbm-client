'use client';

import { useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import type {
  FullInstructorSchemaType,
  InstructorRegistrationStep,
} from '../types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiPencilSimple, PiUser } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';

interface StepReviewProps {
  className?: string;
  classes: TClass[];
  vehicles: TVehicle[];
  onGoToStep: (step: InstructorRegistrationStep) => void;
  isSubmitting?: boolean;
  selectedAvatar?: TFile;
  uploadedImage?: File;
}

interface ReviewSectionProps {
  title: string;
  stepIndex: number;
  onEdit: (step: number) => void;
  children: React.ReactNode;
}

function ReviewSection({
  title,
  stepIndex,
  onEdit,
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
          Bearbeiten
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
  onGoToStep,
  isSubmitting,
  selectedAvatar,
  uploadedImage,
}: StepReviewProps) {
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
  const formatDate = (date: Date | undefined): string => {
    if (!date) return '';
    try {
      return format(date, 'dd.MM.yyyy', { locale: de });
    } catch {
      return '';
    }
  };

  const handleEdit = (step: number) => {
    onGoToStep(step as InstructorRegistrationStep);
  };

  // Get image preview URL
  const getImagePreview = (): string | null => {
    if (uploadedImage) {
      return URL.createObjectURL(uploadedImage);
    }
    if (selectedAvatar) {
      return selectedAvatar.url;
    }
    return null;
  };

  const imagePreview = getImagePreview();

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Zusammenfassung
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Überprüfen Sie die eingegebenen Daten vor dem Speichern
        </p>
      </div>

      {/* Review Sections */}
      <div className="space-y-4">
        {/* Photo */}
        <ReviewSection
          title="Foto"
          stepIndex={0}
          onEdit={handleEdit}
        >
          <div className="flex items-center gap-4">
            {imagePreview ? (
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-gray-200">
                <Image
                  src={imagePreview}
                  alt="Fahrlehrer Foto"
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                <PiUser className="h-8 w-8 text-gray-400" />
              </div>
            )}
            <span className="text-sm text-gray-500">
              {imagePreview
                ? 'Foto hochgeladen'
                : 'Kein Foto ausgewählt'}
            </span>
          </div>
        </ReviewSection>

        {/* Personal Info */}
        <ReviewSection
          title="Persönliche Informationen"
          stepIndex={1}
          onEdit={handleEdit}
        >
          <ReviewField
            label="Anrede"
            value={formData.personal?.salutation}
          />
          <ReviewField
            label="Vorname"
            value={formData.personal?.first_name}
          />
          <ReviewField
            label="Nachname"
            value={formData.personal?.last_name}
          />
          <ReviewField
            label="Mittlerer Name"
            value={formData.personal?.middle_name}
          />
          <ReviewField
            label="E-Mail"
            value={formData.personal?.email}
          />
          <ReviewField
            label="Telefon"
            value={formData.personal?.telephone}
          />
          <ReviewField
            label="Adresse"
            value={formData.personal?.address}
          />
          <ReviewField
            label="Postleitzahl"
            value={formData.personal?.postcode}
          />
          <ReviewField
            label="Stadt"
            value={formData.personal?.city}
          />
          <ReviewField
            label="Land"
            value={formData.personal?.country}
          />
          <ReviewField
            label="Geburtsdatum"
            value={formatDate(formData.personal?.birthday)}
          />
        </ReviewSection>

        {/* Training */}
        <ReviewSection
          title="Schulung & Fahrzeuge"
          stepIndex={2}
          onEdit={handleEdit}
        >
          <ReviewField
            label="Klassen"
            value={getMultipleDisplayNames(formData.training?.classes, classes)}
          />
          <ReviewField
            label="Fahrzeuge"
            value={getMultipleDisplayNames(formData.training?.vehicles, vehicles)}
          />
          {formData.training?.additional_info && (
            <div className="col-span-full mt-2">
              <span className="block text-gray-500">Notizen</span>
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

      {isSubmitting && (
        <div className="flex items-center justify-center py-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="ml-2 text-sm text-gray-500">
            Wird gespeichert...
          </span>
        </div>
      )}
    </div>
  );
}
