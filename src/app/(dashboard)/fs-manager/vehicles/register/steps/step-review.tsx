'use client';

import { useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import type {
  FullVehicleSchemaType,
  VehicleFormUtils,
  VehicleRegistrationStep,
} from '../types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiPencilSimple } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { createSafeMarkup } from '@/utils/sanitize-html';

interface StepReviewProps {
  className?: string;
  utils: VehicleFormUtils;
  onGoToStep: (step: VehicleRegistrationStep) => void;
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
  utils,
  onGoToStep,
  isSubmitting,
}: StepReviewProps) {
  const { watch } = useFormContext<FullVehicleSchemaType>();

  const formData = watch();

  // Helper to get display name from options
  const getDisplayName = (
    value: string | undefined,
    options: { name: string; value: string }[]
  ): string => {
    if (!value) return '';
    const option = options.find((opt) => opt.value === value);
    return option?.name || value;
  };

  // Helper to get multiple display names
  const getMultipleDisplayNames = (
    values: string[] | undefined,
    options: { name: string; value: string }[]
  ): string => {
    if (!values || values.length === 0) return '';
    return values
      .map((v) => options.find((opt) => opt.value === v)?.name || v)
      .join(', ');
  };

  // Format date for display
  const formatDate = (dateStr: string | undefined): string => {
    if (!dateStr) return '';
    try {
      return format(new Date(dateStr), 'dd.MM.yyyy', { locale: de });
    } catch {
      return dateStr;
    }
  };

  // Format price for display
  const formatPrice = (price: string | undefined): string => {
    if (!price) return '';
    const num = parseFloat(price);
    if (isNaN(num)) return price;
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(num);
  };

  const handleEdit = (step: number) => {
    onGoToStep(step as VehicleRegistrationStep);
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
        {/* Basic Info */}
        <ReviewSection
          title="Grundinformationen"
          stepIndex={0}
          onEdit={handleEdit}
        >
          <ReviewField label="Fahrzeugname" value={formData.basicInfo?.name} />
          <ReviewField
            label="Kennzeichen"
            value={formData.basicInfo?.license_plate}
          />
          <ReviewField
            label="Marke"
            value={getDisplayName(
              formData.basicInfo?.brand,
              utils.brandOptions
            )}
          />
          <ReviewField label="Modell" value={formData.basicInfo?.model} />
          <ReviewField
            label="Fahrzeugtyp"
            value={formData.basicInfo?.vehicle_type}
          />
          <ReviewField label="Baujahr" value={formData.basicInfo?.year} />
          <ReviewField
            label="Farbe"
            value={getDisplayName(
              formData.basicInfo?.color,
              utils.colorOptions
            )}
          />
          <ReviewField
            label="Status"
            value={getDisplayName(
              formData.basicInfo?.status,
              utils.statusOptions
            )}
          />
        </ReviewSection>

        {/* Technical */}
        <ReviewSection
          title="Technische Daten"
          stepIndex={1}
          onEdit={handleEdit}
        >
          <ReviewField
            label="Getriebe"
            value={getDisplayName(
              formData.technical?.transmission,
              utils.transmissionOptions
            )}
          />
          <ReviewField
            label="Kraftstoffart"
            value={getDisplayName(
              formData.technical?.fuel_type,
              utils.fuelTypeOptions
            )}
          />
          <ReviewField label="FIN" value={formData.technical?.vin} />
          <ReviewField
            label="Fahrgestellnummer"
            value={formData.technical?.chassis_no}
          />
          <ReviewField
            label="Aktueller Kilometerstand"
            value={
              formData.technical?.current_millage
                ? `${formData.technical.current_millage} km`
                : undefined
            }
          />
          <ReviewField label="Sitzplätze" value={formData.technical?.seats} />
        </ReviewSection>

        {/* Dates & Financial */}
        <ReviewSection
          title="Termine & Finanzen"
          stepIndex={2}
          onEdit={handleEdit}
        >
          <ReviewField
            label="Zulassungsdatum"
            value={formatDate(formData.datesFinancial?.registration_date)}
          />
          <ReviewField
            label="Nächste HU"
            value={formatDate(formData.datesFinancial?.next_inspection_date)}
          />
          <ReviewField
            label="Versicherungsablauf"
            value={formatDate(formData.datesFinancial?.insurance_expiry)}
          />
          <ReviewField
            label="Kaufdatum"
            value={formatDate(formData.datesFinancial?.purchase_date)}
          />
          <ReviewField
            label="Kaufpreis"
            value={formatPrice(formData.datesFinancial?.purchase_price)}
          />
        </ReviewSection>

        {/* Assignment */}
        <ReviewSection title="Zuweisung" stepIndex={3} onEdit={handleEdit}>
          <ReviewField
            label="Klassen"
            value={getMultipleDisplayNames(
              formData.assignment?.classes,
              utils.classOptions
            )}
          />
          <ReviewField
            label="Fahrlehrer"
            value={getMultipleDisplayNames(
              formData.assignment?.driving_instructors,
              utils.instructorOptions
            )}
          />
          <ReviewField
            label="Filialen"
            value={getMultipleDisplayNames(
              formData.assignment?.branches,
              utils.branchOptions
            )}
          />
          {formData.assignment?.maintenance_notes && (
            <div className="col-span-full mt-2">
              <span className="block text-gray-500">Wartungsnotizen</span>
              <div
                className="prose prose-sm mt-1 max-w-none text-gray-900"
                dangerouslySetInnerHTML={createSafeMarkup(
                  formData.assignment.maintenance_notes
                )}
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
