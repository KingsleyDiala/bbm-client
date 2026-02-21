'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import type { FormsTranslationFn } from '@/types/i18n';
import type { FullRegistrationSchemaType } from '../../types';
import { PiInfo } from 'react-icons/pi';
import cn from '@/utils/class-names';
import type { TClass } from '@/data/api/helper/fahrschule/class';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  { ssr: false, loading: () => <SelectLoader /> }
);

interface ClassUpgradeFieldsProps {
  t: FormsTranslationFn;
  availableClasses: TClass[];
}

export default function ClassUpgradeFields({
  t,
  availableClasses,
}: ClassUpgradeFieldsProps) {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<FullRegistrationSchemaType>();

  const upgradeHoldingSince = watch('training.upgrade_holding_since');
  const upgradeFromClassId = watch('training.upgrade_from_class_id');

  // Filter to motorcycle classes only
  const motorcycleClasses = availableClasses.filter((c) =>
    ['A', 'A1', 'A2', 'AM'].includes(c.name)
  );

  const classOptions = motorcycleClasses.map((c) => ({
    value: c.id,
    name: c.name,
    label: c.name,
  }));

  // Calculate if 2+ years holding
  const qualifiesShort = (() => {
    if (!upgradeHoldingSince) return false;
    const holdingDate = new Date(upgradeHoldingSince);
    const now = new Date();
    const monthsDiff =
      (now.getFullYear() - holdingDate.getFullYear()) * 12 +
      (now.getMonth() - holdingDate.getMonth());
    return monthsDiff >= 24;
  })();

  const selectedClassName =
    motorcycleClasses.find((c) => c.id === upgradeFromClassId)?.name || '';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          name="training.upgrade_from_class_id"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              name="training.upgrade_from_class_id"
              label={t('studentRegistration.labels.upgradeFromClass')}
              options={classOptions}
              value={value || ''}
              onChange={onChange}
              returnType="string"
              errorMessage={
                (errors as any)?.training?.upgrade_from_class_id?.message
              }
              required
            />
          )}
        />

        <Controller
          name="training.upgrade_holding_since"
          control={control}
          render={({ field: { onChange, value } }) => (
            <DatePicker
              label={t('studentRegistration.labels.upgradeHoldingSince')}
              selected={value ? new Date(value) : null}
              onChange={(date: Date | null) =>
                onChange(date?.toISOString() || '')
              }
              placeholderText="DD.MM.YYYY"
              required
            />
          )}
        />
      </div>

      {/* Info badge showing qualification result */}
      {upgradeHoldingSince && upgradeFromClassId && (
        <div
          className={cn(
            'flex items-center gap-2 rounded-lg p-3 text-sm',
            qualifiesShort
              ? 'bg-blue-50 text-blue-700'
              : 'bg-amber-50 text-amber-700'
          )}
        >
          <PiInfo className="h-4 w-4 flex-shrink-0" />
          {qualifiesShort
            ? t('studentRegistration.info.upgradeShortExam').replace(
                '{className}',
                selectedClassName
              )
            : t('studentRegistration.info.upgradeFullTraining')}
        </div>
      )}
    </div>
  );
}
