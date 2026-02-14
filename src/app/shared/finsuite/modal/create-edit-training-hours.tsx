'use client';

import React from 'react';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import MultiSelect from '@/components/ui/multi-select';
import { usePathname, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import SwitchComponent from '@/components/ui/switch-component';
import cn from '@/utils/class-names';
import { TTrainingHour } from '@/data/api/helper/fahrschule/finSuite/training-hours';
import useTrainingHoursStore from 'store/fs-manager/finsuite/training-hours-store';
import useClassStore from 'store/fs-manager/class-store';
import trainingHoursApi from '@/data/api/fs-manager/finSuite/training-details';
import QuantityInput from '@/components/ui/quantity-input';
import {
  addUpdateTrainingHourSchema,
  AddUpdateTrainingHourInput,
} from '@/utils/validators/create-update-training-hours.schema.';
import toast from 'react-hot-toast';
import compareObjects from '@/utils/compare-objects';
import axios, { isAxiosError } from 'axios';
import { useQuery } from '@tanstack/react-query';
import priceListEntryTypeApi from '@/data/api/fs-manager/static-data/entry-types-api';
import { QUERY_KEYS } from '@/config/query-config';
import { useAlert } from '@/hooks/use-alert';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';

export default function TrainingHoursFormModalView(props: {
  trainingHour?: TTrainingHour;
  onClose?: () => void;
}) {
  const store = useTrainingHoursStore();
  const router = useRouter();
  const pathname = usePathname();
  const showAlert = useAlert();
  const { showError } = useFeedbackModal();
  const t = useTranslations('forms.trainingHours');
  const tCommon = useTranslations('common');

  const defaultValues = {
    duplicate_class_details: false,
    type: props.trainingHour?.product?.id ?? undefined,
    class_id: props.trainingHour?.class_id ?? undefined,
    mandatory_hours: props.trainingHour?.mandatory_hours ?? 0,
    duplicate_class_id: undefined,
    mins_per_hour: props.trainingHour?.mins_per_hour ?? 45,
  };

  const onSubmit: SubmitHandler<AddUpdateTrainingHourInput> = async (data) => {
    try {
      if (props.trainingHour) {
        // Update training data
        //@ts-ignore
        const payload = compareObjects(defaultValues, data);

        const response = await trainingHoursApi.update(
          props.trainingHour.id,
          payload
        );

        store.updateTrainingHour(response.data);
        toast.success(t('updateSuccess'));

        // Close modal
        pathname ===
        routes.fsManager.finSuite.trainingHours.update(props.trainingHour.id)
          ? router.push(routes.fsManager.finSuite.trainingHours.index)
          : props.onClose && props.onClose();
      } else {
        // Create new training detail record
        const response = await trainingHoursApi.create(data);

        // Handle response
        if (Array.isArray(response.data)) {
          const data = [...store.trainingHours, ...response.data];
          store.setTrainingHours(data);
        } else {
          store.addTrainingHour(response.data);
        }
        toast.success(t('createSuccess'));

        // Close modal
        pathname === routes.fsManager.finSuite.trainingHours.create
          ? router.push(routes.fsManager.finSuite.trainingHours.index)
          : props.onClose && props.onClose();
      }
    } catch (error: any) {
      if (isAxiosError(error)) {
        if (error.status === 400) {
          showAlert({
            title: t('invalidInput'),
            description:
              error.response?.data?.message ||
              error.response?.data?.msg ||
              t('invalidInputMessage'),
          });
        } else if (error.status === 409) {
          showAlert({
            title: t('duplicateEntry'),
            description:
              error.response?.data?.message ||
              error.response?.data?.msg ||
              t('duplicateEntryMessage'),
          });
        } else {
          showAlert({
            title: t('unknownError'),
            description:
              error.response?.data?.message ||
              error.response?.data?.msg ||
              t('unknownErrorMessage'),
          });
        }
      } else {
        showError(t('unknownErrorMessage'), {
          title: tCommon('error'),
        });
      }
    }
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-5 py-3 text-lg">
        {props.trainingHour
          ? t('editTitle', { type: props.trainingHour.type })
          : t('createTitle')}
      </Title>
      <Form<AddUpdateTrainingHourInput>
        validationSchema={addUpdateTrainingHourSchema}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({
          register,
          control,
          watch,
          formState: { errors, isDirty, isValid, isSubmitting },
        }) => {
          const disabled = Boolean(isValid && isDirty);

          return (
            <>
              <TrainingHoursForm
                control={control}
                register={register}
                errors={errors}
                trainingHour={props.trainingHour}
                watch={watch}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="flat"
                  onClick={() =>
                    pathname ===
                      routes.fsManager.finSuite.trainingHours.create ||
                    (props.trainingHour &&
                      pathname ===
                        routes.fsManager.finSuite.trainingHours.update(
                          props.trainingHour.id
                        ))
                      ? router.push(
                          routes.fsManager.finSuite.trainingHours.index
                        )
                      : props.onClose && props.onClose()
                  }
                >
                  {tCommon('cancel')}
                </Button>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!disabled}
                  color="primary"
                  className={cn(`w-auto`)}
                >
                  {tCommon('save')}
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}

export function TrainingHoursForm({
  control,
  errors,
  trainingHour,
  watch,
}: any) {
  const store = useClassStore();
  const t = useTranslations('forms.trainingHours');

  // Fetch entry types/products
  const entryTypesQuery = useQuery({
    queryKey: [QUERY_KEYS.ENTRY_TYPES],
    queryFn: priceListEntryTypeApi.getAll,
  });

  // Import useFeedbackModal hook
  const { showError } = useFeedbackModal();
  const tCommon = useTranslations('common');

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (entryTypesQuery.error) {
      const error = entryTypesQuery.error;
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            error.message,
          {
            title: tCommon('error'),
          }
        );
      } else {
        showError(t('fetchEntriesError'), {
          title: tCommon('error'),
        });
      }
    }
  }, [entryTypesQuery.error, t, showError, tCommon]);

  const options = store.classes
    .filter((x) => x.training_details.length && x.is_active)
    .map((item) => ({
      value: item.id,
      label: item.name,
      name: item.name,
      category: item.category,
    }));

  const classOption = store.classes
    .filter((x) => x.is_active)
    .map((item) => ({
      value: item.id,
      label: item.name,
      name: item.name,
      category: item.category,
    }));

  const productOptions = entryTypesQuery.data?.data
    ? entryTypesQuery.data.data?.map((entry) => ({
        value: entry.id,
        name: entry.name,
        label: entry.name,
        description: entry.description || undefined,
      }))
    : [];

  return (
    <div className="flex flex-col gap-5 text-gray-700">
      <Controller
        name="duplicate_class_details"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            name="duplicate_class_details"
            value={value}
            checked={value}
            onChange={onChange}
            onBlur={onBlur}
            className="ml-1 mt-1"
            isDisabled={Boolean(!!trainingHour)}
          >
            <p className="text-[0.9rem]">{t('transferData')}</p>
          </SwitchComponent>
        )}
      />
      {watch('duplicate_class_details') && !trainingHour && (
        <Controller
          control={control}
          name="duplicate_class_id"
          render={({ field: { onChange, value, onBlur } }) => (
            <MultiSelect
              label={t('transferDataLabel')}
              placeholder={t('selectClassPlaceholder')}
              options={options}
              onChange={(val) => onChange(val[0])}
              value={value ? [value] : []}
              error={errors?.duplicate_class_id?.message as string}
              onBlur={onBlur}
              multiple={false}
              searchable
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="class_id"
        render={({ field: { onChange, value, onBlur } }) => (
          <MultiSelect
            label={t('classLabel')}
            placeholder={t('selectClassPlaceholder')}
            options={classOption}
            onChange={(val) => onChange(val[0])}
            value={value ? [value] : []}
            error={errors?.class_id?.message as string}
            onBlur={onBlur}
            withSection
            searchable
            multiple={false}
          />
        )}
      />
      {!watch('duplicate_class_details') && (
        <Controller
          control={control}
          name="type"
          render={({ field: { onChange, value, onBlur } }) => {
            return (
              <MultiSelect
                label={t('trainingTypeLabel')}
                placeholder={t('selectTrainingTypePlaceholder')}
                options={productOptions}
                onChange={(val) => onChange(val[0])}
                value={value ? [value] : []}
                searchable
                error={errors?.type?.message as string}
                onBlur={onBlur}
                multiple={false}
              />
            );
          }}
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        {!watch('duplicate_class_details') && (
          <Controller
            name="mandatory_hours"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <QuantityInput
                  minDecrement={0}
                  onChange={onChange}
                  defaultValue={value}
                  name="mandatory_hours"
                  onBlur={onBlur}
                  label={t('mandatoryHoursLabel')}
                  error={errors?.mandatory_hours?.message as string}
                />
              );
            }}
          />
        )}

        {!watch('duplicate_class_details') && (
          <Controller
            name="mins_per_hour"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => {
              return (
                <QuantityInput
                  min={0}
                  minDecrement={0}
                  incrementBy={5}
                  onChange={onChange}
                  defaultValue={value}
                  name="mins_per_hour"
                  onBlur={onBlur}
                  label={t('minsPerHourLabel')}
                  error={errors?.mins_per_hour?.message as string}
                />
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
