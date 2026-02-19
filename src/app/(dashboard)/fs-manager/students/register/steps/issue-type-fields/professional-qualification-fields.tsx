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

interface ProfessionalQualificationFieldsProps {
  t: FormsTranslationFn;
}

export default function ProfessionalQualificationFields({
  t,
}: ProfessionalQualificationFieldsProps) {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  const profQualType = watch('training.prof_qual_type');

  const typeOptions = [
    {
      value: 'INITIAL_QUALIFICATION',
      name: t('studentRegistration.options.profQualType.initial'),
      label: t('studentRegistration.options.profQualType.initial'),
    },
    {
      value: 'REFRESHER',
      name: t('studentRegistration.options.profQualType.refresher'),
      label: t('studentRegistration.options.profQualType.refresher'),
    },
  ];

  return (
    <div className="space-y-4">
      <Controller
        name="training.prof_qual_type"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            name="training.prof_qual_type"
            label={t('studentRegistration.labels.profQualType')}
            options={typeOptions}
            value={value || ''}
            onChange={onChange}
            returnType="string"
            errorMessage={(errors as any)?.training?.prof_qual_type?.message}
            required
          />
        )}
      />

      {profQualType === 'INITIAL_QUALIFICATION' && (
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
          <div className="mb-1 flex items-center gap-2 font-medium">
            <PiInfo className="h-4 w-4" />
            {t('studentRegistration.options.profQualType.initial')}
          </div>
          <p>140 Stunden Erstausbildung</p>
        </div>
      )}

      {profQualType === 'REFRESHER' && (
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
          <div className="mb-1 flex items-center gap-2 font-medium">
            <PiInfo className="h-4 w-4" />
            {t('studentRegistration.options.profQualType.refresher')}
          </div>
          <p>5 Module x 7 Stunden = 35 Stunden</p>
        </div>
      )}

      {/* IHK exam note */}
      <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
        <PiInfo className="mb-0.5 inline h-4 w-4" />{' '}
        {t('studentRegistration.info.profQualIhkExam')}
      </div>
    </div>
  );
}
