'use client';

import { useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import type { FullUserSchemaType, UserRegistrationStep } from '../types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiPencilSimple } from 'react-icons/pi';
import { Button } from '@/components/ui/button';

interface StepReviewProps {
  className?: string;
  onGoToStep: (step: UserRegistrationStep) => void;
  isSubmitting?: boolean;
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
  onGoToStep,
  isSubmitting,
}: StepReviewProps) {
  const { watch } = useFormContext<FullUserSchemaType>();

  const formData = watch();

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
    onGoToStep(step as UserRegistrationStep);
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Zusammenfassung</h3>
        <p className="mt-1 text-sm text-gray-500">
          Überprüfen Sie die eingegebenen Daten vor dem Speichern
        </p>
      </div>

      {/* Review Sections */}
      <div className="space-y-4">
        {/* Personal Info */}
        <ReviewSection
          title="Persönliche Informationen"
          stepIndex={0}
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
            label="Mittlerer Name"
            value={formData.personal?.middle_name}
          />
          <ReviewField
            label="Nachname"
            value={formData.personal?.last_name}
          />
          <ReviewField
            label="Geburtsdatum"
            value={formatDate(formData.personal?.birthday)}
          />
        </ReviewSection>

        {/* Contact Info */}
        <ReviewSection
          title="Kontakt & Adresse"
          stepIndex={1}
          onEdit={handleEdit}
        >
          <ReviewField label="E-Mail" value={formData.contact?.email} />
          <ReviewField label="Telefon" value={formData.contact?.phone} />
          <ReviewField label="Adresse" value={formData.contact?.address} />
          <ReviewField label="Postleitzahl" value={formData.contact?.postcode} />
          <ReviewField label="Stadt" value={formData.contact?.city} />
          <ReviewField label="Land" value={formData.contact?.country} />
        </ReviewSection>

        {/* Access Info */}
        <ReviewSection
          title="Zugang & Sicherheit"
          stepIndex={2}
          onEdit={handleEdit}
        >
          <ReviewField
            label="Rollen"
            value={formData.access?.roles?.join(', ')}
          />
          <ReviewField label="Status" value={formData.access?.status} />
          <ReviewField
            label="Aktiv ab"
            value={formatDate(formData.access?.active_since)}
          />
          <ReviewField
            label="Passwort"
            value={
              formData.access?.temporary_password ? '••••••••' : undefined
            }
          />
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
