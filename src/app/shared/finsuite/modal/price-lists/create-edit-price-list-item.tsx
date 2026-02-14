'use client';

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import Select from '@/components/ui/select-dropdown';
import {
  addPriceListItemSchema,
  AddPriceListItemInput,
} from '@/utils/validators/price-list-schema';
import usePriceListStore, {
  TPriceListItem,
} from 'store/fs-manager/finsuite/price-list-store';
import priceListItemApi from '@/data/api/fs-manager/finSuite/price-list-items-api';
import useClassStore from 'store/fs-manager/class-store';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import taxRateApi from '@/data/api/fs-manager/static-data/tax-rates-api';
import axios, { AxiosResponse, isAxiosError } from 'axios';
import priceListEntryTypeApi from '@/data/api/fs-manager/static-data/entry-types-api';
import cn from '@/utils/class-names';
import SwitchComponent from '@/components/ui/switch-component';
import { useModal } from '@/app/shared/modal-views/use-modal';
import AlertComponent from '@/components/alert';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';

export default function PriceListItemFormModalView({
  item,
  onClose,
  priceListId,
}: {
  item?: TPriceListItem;
  onClose: (value: boolean) => void;
  priceListId?: string;
}) {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const store = usePriceListStore();
  const queryClient = useQueryClient();
  const classesStore = useClassStore();
  const { openModal, closeModal } = useModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('forms.priceList');
  const tCommon = useTranslations('common');
  const createPriceListItem =
    priceListId && store.getPriceListById(priceListId);

  // Fetch classes
  const classesQuery = useQuery({
    queryKey: [QUERY_KEYS.CLASSES],
    queryFn: classApi.getAll,
  });

  // Handle classes success (v5 pattern)
  useEffect(() => {
    if (classesQuery.data) {
      classesStore.setClasses(classesQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classesQuery.data]);

  // Handle classes error (v5 pattern)
  useEffect(() => {
    if (classesQuery.error) {
      classesStore.setClassError(classesQuery.error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classesQuery.error]);

  const onSubmit: SubmitHandler<AddPriceListItemInput> = async (data) => {
    try {
      if (item) {
        // Update price List
        const payload = { ...data } as any;
        const response = await priceListItemApi.update(item?.id, payload);
        store.updatePriceListItem(response.data);
        onClose(false);
        // Invalidate price list items
        queryClient.invalidateQueries({ queryKey: ['price-list-items'] });
        toast.success(t('updateSuccess'));
      } else {
        // Create price list
        const payload = { ...data } as any;
        const response = await priceListItemApi.create(payload);
        store.addPriceListItem(response.data);
        onClose(false);
        // Invalidate price list items
        queryClient.invalidateQueries({ queryKey: ['price-list-items'] });
        toast.success(t('createSuccess'));
      }
    } catch (error: any) {
      if (isAxiosError(error)) {
        if (error.status === 409) {
          openModal({
            view: (
              <AlertComponent
                description={error.response?.data.message}
                title="Eintrag bereits vorhanden"
                cancelButton={{
                  color: 'primary',
                  variant: 'solid',
                  label: 'Schließen',
                  onClick: () => closeModal(),
                }}
              />
            ),
          });
        } else if (error.status === 400) {
          openModal({
            view: (
              <AlertComponent
                description={
                  error.response?.data?.message ||
                  'Ungültige Eingabe. Bitte überprüfe die Felder und versuche es erneut.'
                }
                title="Ungültige Eingabe"
                cancelButton={{
                  color: 'primary',
                  variant: 'solid',
                  label: 'Schließen',
                  onClick: () => closeModal(),
                }}
              />
            ),
          });
        } else {
          showError(
            error.response?.data?.message || error.message || tCommon('error'),
            {
              title: tCommon('error'),
            }
          );
        }
      } else {
        showError(tCommon('error'), {
          title: tCommon('error'),
        });
      }
    }
  };

  const defaultValues = {
    price_list_id: priceListId ?? item?.price_list_id,
    print_contract: item?.print_contract ?? true,
    additional_class_price: item?.additional_class_price.toFixed(2),
    main_class_price: item?.main_class_price.toFixed(2),
    upgrade_price: item?.upgrade_price.toFixed(2),
    tax_rate_id: item?.tax_rate.id,
    class_id: item?.class.id || '',
    entry_type_id: item?.entry_type.id || undefined,
    description: item?.description || '',
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {item
          ? `${item.entry_type.name} bearbeiten`
          : `Neu Artikel für ${
              createPriceListItem && createPriceListItem.name
            }`}
      </Title>
      <Form<AddPriceListItemInput>
        validationSchema={addPriceListItemSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({
          register,
          control,
          setValue,
          watch,
          formState: { errors, isValid, isDirty, isSubmitting },
        }) => {
          const isDisabled = Boolean(isDirty && isValid);
          return (
            <>
              <PriceListForm
                control={control}
                register={register}
                errors={errors}
                priceList={item}
                setValue={setValue}
                priceListId={priceListId}
                watch={watch}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="flat"
                  onClick={() => onClose(false)}
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  disabled={!isDisabled}
                  isLoading={isSubmitting}
                  className={cn(`w-auto`)}
                  color="primary"
                >
                  Speichern
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}

export function PriceListForm({
  register,
  control,
  errors,
  setValue,
  priceListId,
  watch,
}: any) {
  const classStore = useClassStore();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const tCommon = useTranslations('common');
  const priceListItems = queryClient.getQueryData<
    AxiosResponse<TPriceListItem[]>
  >(['price-list-items']);

  // Fetch tax rates
  const taxRateQuery = useQuery({
    queryKey: [QUERY_KEYS.TAX_RATES],
    queryFn: taxRateApi.getAll,
  });

  // Handle tax rates success (v5 pattern)
  React.useEffect(() => {
    if (taxRateQuery.data) {
      setValue(
        'tax_rate_id',
        taxRateQuery.data.data.find((x) => x.rate === 19)?.id,
        {
          shouldValidate: true,
        }
      );
    }
  }, [taxRateQuery.data, setValue]);

  // Handle tax rates error (v5 pattern)
  React.useEffect(() => {
    if (taxRateQuery.error) {
      if (axios.isAxiosError(taxRateQuery.error)) {
        showError(
          taxRateQuery.error.response?.data?.message ||
            taxRateQuery.error.response?.data?.msg ||
            taxRateQuery.error.message,
          {
            title: tCommon('error'),
          }
        );
      } else {
        showError(tCommon('error'), {
          title: tCommon('error'),
        });
      }
    }
  }, [taxRateQuery.error, showError, tCommon]);

  // Fetch entry types
  const entryTypesQuery = useQuery({
    queryKey: [QUERY_KEYS.ENTRY_TYPES],
    queryFn: priceListEntryTypeApi.getAll,
  });

  // Handle entry types error (v5 pattern)
  React.useEffect(() => {
    if (entryTypesQuery.error) {
      if (axios.isAxiosError(entryTypesQuery.error)) {
        showError(
          entryTypesQuery.error.response?.data?.message ||
            entryTypesQuery.error.response?.data?.msg ||
            entryTypesQuery.error.message,
          {
            title: tCommon('error'),
          }
        );
      } else {
        showError(tCommon('error'), {
          title: tCommon('error'),
        });
      }
    }
  }, [entryTypesQuery.error, showError, tCommon]);

  const classOptions = classStore.classes.map((item) => ({
    value: item.id,
    label: item.name,
    name: item.name,
    category: item.category,
  }));

  const taxRateOptions = taxRateQuery.data?.data
    ? taxRateQuery.data.data?.map((rate) => ({
        value: rate.id,
        name: `${rate.rate.toFixed(2)}% - ${rate.description}`,
        label: `${rate.rate.toFixed(2)}% - ${rate.description}`,
      }))
    : [];

  const entryTypeOptions = entryTypesQuery.data?.data
    ? entryTypesQuery.data.data?.map((entry) => ({
        value: entry.id,
        name: entry.name,
        label: entry.description,
      }))
    : [];

  // Carry out a validation to ensure that no already existing price list item record with the data.entry_type_id and class_id exist already. If it does, return the appropriate error. If data.entry_type_id or class_id is not passed,

  const disabledEntryTypes = React.useMemo(() => {
    if (!priceListItems || !entryTypeOptions) return [];
    // Get the currently selected class_id from the form values
    const selectedClassId = watch('class_id');
    if (!selectedClassId) return [];
    // Find all entry_type_ids in priceListItems that have the selected class_id
    return (
      priceListItems.data
        ?.filter(
          (item) =>
            item.class.id === selectedClassId &&
            item.price_list_id === priceListId
        )
        .map((item) => item.entry_type.id) || []
    );
  }, [priceListItems, entryTypeOptions, watch('class_id')]);

  return (
    <div className="col-span-2 grid grid-cols-1 flex-col gap-4 text-gray-700 @container sm:grid-cols-2">
      <Controller
        control={control}
        name="class_id"
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="class_id"
            label="Klasse *"
            placeholder="Klasse auswählen"
            onBlur={onBlur}
            options={classOptions}
            selectedKeys={value}
            onChange={onChange}
            value={value}
            errorMessage={errors?.class_id?.message as string}
            returnType="string"
            className="col-span-full"
            withSection
          />
        )}
      />
      <Controller
        control={control}
        name="entry_type_id"
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="entry_type_id"
            label="Eintragart *"
            placeholder="Eintrag auswählen"
            disabledKeys={disabledEntryTypes}
            onBlur={onBlur}
            isDisabled={!watch('class_id')}
            isLoading={entryTypesQuery.isLoading}
            options={entryTypeOptions ?? []}
            onChange={onChange}
            value={value}
            selectedKeys={value?.toString()}
            errorMessage={errors?.entry_type_id?.message as string}
            returnType="string"
            className="col-span-full"
          />
        )}
      />
      <Input
        name="main_class_price"
        label="Preis - Hauptklasse *"
        type="number"
        prefix={'€'}
        placeholder="0.00"
        {...register('main_class_price')}
        error={errors?.main_class_price?.message}
        className="col-span-[1/2]"
      />
      <Input
        name="additional_class_price"
        label="Preis - Weitere Klasse"
        type="number"
        prefix={'€'}
        placeholder="0.00"
        {...register('additional_class_price')}
        error={errors?.additional_class_price?.message}
        className="col-span-[1/2]"
      />
      <Input
        name="upgrade_price"
        label="Preis - Aufstieg"
        type="number"
        prefix={'€'}
        placeholder="0.00"
        {...register('upgrade_price')}
        error={errors?.upgrade_price?.message}
        className="col-span-[1/2]"
      />

      <Controller
        control={control}
        name="tax_rate_id"
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="tax_rate_id"
            label="MwSt. *"
            placeholder="Auswählen"
            options={taxRateOptions ?? []}
            isLoading={taxRateQuery.isLoading}
            onBlur={onBlur}
            onChange={onChange}
            value={value}
            errorMessage={errors?.tax_rate_id?.message as string}
            returnType="string"
            selectedKeys={value?.toString()}
            className="col-span-[1/2]"
          />
        )}
      />

      <Input
        autoComplete="off"
        type="text"
        label="Beschreibung"
        labelClassName=""
        placeholder=""
        className="col-span-full"
        {...register('description')}
        error={errors?.description?.message as string}
      />

      <Controller
        name="print_contract"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            name="print_contract"
            value={value}
            checked={value}
            onChange={onChange}
            onBlur={onBlur}
            className="mt-1"
            isSelected={value}
          >
            <p className="text-[0.9rem]">Ausdruck auf Ausbildungsvertrag</p>
          </SwitchComponent>
        )}
      />
    </div>
  );
}
