'use client';

import { Controller, useFormContext } from 'react-hook-form';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { useCommonTranslation } from '@/hooks/use-translation';

// Translations
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { useEffect, useState } from 'react';

registerLocale('de', de);
registerLocale('en', en);

// Dynamic imports
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

// Types
interface Props {
  className?: string;
  vehicles?: TVehicle[];
  classes?: TClass[];
}

type SelectOption = {
  value: string;
  name: string;
};

export default function TrainingInfoSection({
  className,
  vehicles,
  classes,
}: Props) {
  const { t } = useCommonTranslation();
  const [classOptions, setClassOptions] = useState<SelectOption[]>([]);
  const [vehicleOptions, setVehicleOptions] = useState<SelectOption[]>([]);

  // Form context
  const {
    control,
    formState: { errors },
  } = useFormContext();

  // Convert data to select options
  function getOptions(
    data: Partial<{ name: string; id: string }[]>
  ): SelectOption[] {
    return data?.map((item: any) => ({
      value: item.id,
      name: item.name,
      category: item.category,
    }));
  }

  useEffect(() => {
    classes && setClassOptions(getOptions(classes));
    vehicles && setVehicleOptions(getOptions(vehicles));
  }, [classes, vehicles]);

  return (
    <FormGroup
      title={t('forms.sections.trainingInfo')}
      description="Füg hier die erforderlichen Ausbildungsinformationen die sich auf den Fahrlehrer bezieht hinzu"
      className={cn(className)}
    >
      <Controller
        name="classes"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              options={classOptions}
              label={t('forms.labels.class')}
              name="classes"
              withCheckBox
              withChips
              value={value}
              onChange={onChange}
              selectedKeys={value}
              // @ts-ignore
              errorMessage={
                errors?.classes && (errors?.classes?.message as string)
              }
              withSection
              returnType="array"
              selectionMode="multiple"
            />
          );
        }}
      />

      <Controller
        name="vehicles"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            options={vehicleOptions}
            label={t('forms.labels.vehicle')}
            name="vehicles"
            withCheckBox
            withChips
            value={value}
            onChange={onChange}
            selectedKeys={value}
            errorMessage={errors?.vehicles?.message as string}
            returnType="array"
            multiple
            selectionMode="multiple"
          />
        )}
      />

      <Controller
        control={control}
        name="additional_info"
        render={({ field: { onChange, value } }) => (
          <QuillEditor
            value={value}
            onChange={onChange}
            label={t('forms.labels.notes')}
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
