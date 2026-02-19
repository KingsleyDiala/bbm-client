'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { DatePicker } from '@/components/ui/datepicker';
import type { FormsTranslationFn } from '@/types/i18n';
import type { FullRegistrationSchemaType } from '../../types';
import { PiInfo, PiWarning } from 'react-icons/pi';
import { differenceInDays } from 'date-fns';

interface RenewalFieldsProps {
  t: FormsTranslationFn;
}

export default function RenewalFields({ t }: RenewalFieldsProps) {
  const { control, watch } = useFormContext<FullRegistrationSchemaType>();

  const renewalExpiryDate = watch('training.renewal_expiry_date');

  const daysUntilExpiry = renewalExpiryDate
    ? differenceInDays(new Date(renewalExpiryDate), new Date())
    : null;

  return (
    <div className="space-y-4">
      <Controller
        name="training.renewal_expiry_date"
        control={control}
        render={({ field: { onChange, value } }) => (
          <DatePicker
            label={t('studentRegistration.labels.renewalExpiryDate')}
            selected={value ? new Date(value) : null}
            onChange={(date: Date | null) =>
              onChange(date?.toISOString() || '')
            }
            placeholderText="DD.MM.YYYY"
            required
          />
        )}
      />

      {/* No training info */}
      <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
        <PiInfo className="mb-0.5 inline h-4 w-4" />{' '}
        {t('studentRegistration.info.renewalNoTraining')}
      </div>

      {/* Expiry warning */}
      {daysUntilExpiry !== null && daysUntilExpiry > 0 && daysUntilExpiry < 60 && (
        <div className="rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
          <PiWarning className="mb-0.5 inline h-4 w-4" />{' '}
          {t('studentRegistration.info.renewalExpiryWarning').replace(
            '{days}',
            String(daysUntilExpiry)
          )}
        </div>
      )}
    </div>
  );
}
