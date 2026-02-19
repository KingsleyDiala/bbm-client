'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/datepicker';
import CheckboxComponent from '@/components/ui/checkbox-component';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import type { FormsTranslationFn } from '@/types/i18n';
import type { FullRegistrationSchemaType } from '../../types';
import { PiWarning, PiCheckCircle } from 'react-icons/pi';
import cn from '@/utils/class-names';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  { ssr: false, loading: () => <SelectLoader /> }
);

interface ReissuanceFieldsProps {
  t: FormsTranslationFn;
}

export default function ReissuanceFields({ t }: ReissuanceFieldsProps) {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  const sperrfristEnd = watch('training.sperrfrist_end');
  const mpuRequired = watch('training.mpu_required');

  const sperrfristPassed =
    sperrfristEnd && new Date(sperrfristEnd) <= new Date();

  const subTypeOptions = [
    {
      value: 'COURT_REVOCATION',
      name: t('studentRegistration.options.reissuanceSubType.courtRevocation'),
      label: t(
        'studentRegistration.options.reissuanceSubType.courtRevocation'
      ),
    },
    {
      value: 'ADMINISTRATIVE_REVOCATION',
      name: t(
        'studentRegistration.options.reissuanceSubType.administrativeRevocation'
      ),
      label: t(
        'studentRegistration.options.reissuanceSubType.administrativeRevocation'
      ),
    },
    {
      value: 'VOLUNTARY_SURRENDER',
      name: t(
        'studentRegistration.options.reissuanceSubType.voluntarySurrender'
      ),
      label: t(
        'studentRegistration.options.reissuanceSubType.voluntarySurrender'
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          name="training.reissuance_sub_type"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              name="training.reissuance_sub_type"
              label={t('studentRegistration.labels.reissuanceSubType')}
              options={subTypeOptions}
              value={value || ''}
              onChange={onChange}
              returnType="string"
              errorMessage={
                (errors as any)?.training?.reissuance_sub_type?.message
              }
              required
            />
          )}
        />

        <Controller
          name="training.sperrfrist_end"
          control={control}
          render={({ field: { onChange, value } }) => (
            <DatePicker
              label={t('studentRegistration.labels.sperrfristEnd')}
              selected={value ? new Date(value) : null}
              onChange={(date: Date | null) =>
                onChange(date?.toISOString() || '')
              }
              placeholderText="DD.MM.YYYY"
            />
          )}
        />
      </div>

      {/* Sperrfrist status indicator */}
      {sperrfristEnd && (
        <div
          className={cn(
            'flex items-center gap-2 rounded-lg p-3 text-sm',
            sperrfristPassed
              ? 'bg-green-50 text-green-700'
              : 'bg-orange-50 text-orange-700'
          )}
        >
          {sperrfristPassed ? (
            <>
              <PiCheckCircle className="h-4 w-4" />
              {t('studentRegistration.info.sperrfristPassed')}
            </>
          ) : (
            <>
              <PiWarning className="h-4 w-4" />
              {t('studentRegistration.info.sperrfristWarning').replace(
                '{date}',
                new Date(sperrfristEnd).toLocaleDateString('de-DE')
              )}
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          name="training.revocation_date"
          control={control}
          render={({ field: { onChange, value } }) => (
            <DatePicker
              label={t('studentRegistration.labels.revocationDate')}
              selected={value ? new Date(value) : null}
              onChange={(date: Date | null) =>
                onChange(date?.toISOString() || '')
              }
              placeholderText="DD.MM.YYYY"
            />
          )}
        />

        <Controller
          name="training.revocation_authority"
          control={control}
          render={({ field }) => (
            <Input
              label={t('studentRegistration.labels.revocationAuthority')}
              placeholder={t(
                'studentRegistration.labels.revocationAuthority'
              )}
              {...field}
              error={
                (errors as any)?.training?.revocation_authority?.message
              }
            />
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          name="training.mpu_required"
          control={control}
          render={({ field: { onChange, value } }) => (
            <CheckboxComponent
              label={t('studentRegistration.labels.mpuRequired')}
              checked={value || false}
              onChange={onChange}
            />
          )}
        />

        {mpuRequired && (
          <Controller
            name="training.mpu_completed_at"
            control={control}
            render={({ field: { onChange, value } }) => (
              <DatePicker
                label={t('studentRegistration.labels.mpuCompletedAt')}
                selected={value ? new Date(value) : null}
                onChange={(date: Date | null) =>
                  onChange(date?.toISOString() || '')
                }
                placeholderText="DD.MM.YYYY"
              />
            )}
          />
        )}
      </div>
    </div>
  );
}
