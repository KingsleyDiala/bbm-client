'use client';

import { Controller, useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import type { FullVehicleSchemaType } from '../types';
import { DatePicker } from '@/components/ui/datepicker';
import MoneyInput from '@/components/ui/money-input';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';

registerLocale('de', de);
registerLocale('en', en);

interface StepDatesFinancialProps {
  className?: string;
}

export default function StepDatesFinancial({
  className,
}: StepDatesFinancialProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<FullVehicleSchemaType>();

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Termine & Finanzen
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Geben Sie wichtige Termine und finanzielle Daten ein
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Registration Date - Optional */}
        <Controller
          name="datesFinancial.registration_date"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale={'de'}
              selected={value ? new Date(value) : null}
              inputProps={{
                label: 'Zulassungsdatum (optional)',
                labelClassName: 'text-sm font-medium',
              }}
              placeholderText="Datum auswählen"
              dateFormat="dd.MM.yyyy"
              onChange={(date) =>
                onChange(
                  date && !Array.isArray(date)
                    ? date.toISOString().split('T')[0]
                    : ''
                )
              }
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors?.datesFinancial?.registration_date?.message}
              calendarClassName="!z-50"
            />
          )}
        />

        {/* Next Inspection Date - Optional */}
        <Controller
          name="datesFinancial.next_inspection_date"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale={'de'}
              selected={value ? new Date(value) : null}
              inputProps={{
                label: 'Nächste HU (optional)',
                labelClassName: 'text-sm font-medium',
              }}
              placeholderText="Datum auswählen"
              dateFormat="dd.MM.yyyy"
              onChange={(date) =>
                onChange(
                  date && !Array.isArray(date)
                    ? date.toISOString().split('T')[0]
                    : ''
                )
              }
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors?.datesFinancial?.next_inspection_date?.message}
              calendarClassName="!z-50"
            />
          )}
        />

        {/* Insurance Expiry - Optional */}
        <Controller
          name="datesFinancial.insurance_expiry"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale={'de'}
              selected={value ? new Date(value) : null}
              inputProps={{
                label: 'Versicherungsablauf (optional)',
                labelClassName: 'text-sm font-medium',
              }}
              placeholderText="Datum auswählen"
              dateFormat="dd.MM.yyyy"
              onChange={(date) =>
                onChange(
                  date && !Array.isArray(date)
                    ? date.toISOString().split('T')[0]
                    : ''
                )
              }
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors?.datesFinancial?.insurance_expiry?.message}
              calendarClassName="!z-50"
            />
          )}
        />

        {/* Purchase Date - Optional */}
        <Controller
          name="datesFinancial.purchase_date"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale={'de'}
              selected={value ? new Date(value) : null}
              inputProps={{
                label: 'Kaufdatum (optional)',
                labelClassName: 'text-sm font-medium',
              }}
              placeholderText="Datum auswählen"
              dateFormat="dd.MM.yyyy"
              onChange={(date) =>
                onChange(
                  date && !Array.isArray(date)
                    ? date.toISOString().split('T')[0]
                    : ''
                )
              }
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors?.datesFinancial?.purchase_date?.message}
              calendarClassName="!z-50"
            />
          )}
        />

        {/* Purchase Price - Optional */}
        <Controller
          name="datesFinancial.purchase_price"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <MoneyInput
              label="Kaufpreis (optional)"
              value={value ? parseFloat(value) : undefined}
              onValueChange={(val) => onChange(val?.toString() || '')}
              onBlur={onBlur}
              errorMessage={errors?.datesFinancial?.purchase_price?.message}
            />
          )}
        />
      </div>
    </div>
  );
}
