'use client';

import { Controller, useFormContext } from 'react-hook-form';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import type { FormsTranslationFn } from '@/types/i18n';
import type { FullRegistrationSchemaType } from '../../types';
import { PiInfo } from 'react-icons/pi';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  { ssr: false, loading: () => <SelectLoader /> }
);

interface KeyNumberFieldsProps {
  t: FormsTranslationFn;
}

export default function KeyNumberFields({ t }: KeyNumberFieldsProps) {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  const keyNumberType = watch('training.key_number_type');

  const typeOptions = [
    {
      value: 'B196',
      name: t('studentRegistration.options.keyNumberType.b196'),
      label: t('studentRegistration.options.keyNumberType.b196'),
    },
    {
      value: 'B96',
      name: t('studentRegistration.options.keyNumberType.b96'),
      label: t('studentRegistration.options.keyNumberType.b96'),
    },
  ];

  return (
    <div className="space-y-4">
      <Controller
        name="training.key_number_type"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            name="training.key_number_type"
            label={t('studentRegistration.labels.keyNumberType')}
            options={typeOptions}
            value={value || ''}
            onChange={onChange}
            returnType="string"
            errorMessage={(errors as any)?.training?.key_number_type?.message}
            required
          />
        )}
      />

      {keyNumberType === 'B196' && (
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
          <div className="mb-1 flex items-center gap-2 font-medium">
            <PiInfo className="h-4 w-4" />
            B196
          </div>
          <p>{t('studentRegistration.info.b196Info')}</p>
        </div>
      )}

      {keyNumberType === 'B96' && (
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
          <div className="mb-1 flex items-center gap-2 font-medium">
            <PiInfo className="h-4 w-4" />
            B96
          </div>
          <p>{t('studentRegistration.info.b96Info')}</p>
        </div>
      )}

      {keyNumberType && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <PiInfo className="mb-0.5 inline h-4 w-4" />{' '}
          {t('studentRegistration.info.keyNumberNoExam', {
            keyType: keyNumberType,
          })}
        </div>
      )}
    </div>
  );
}
