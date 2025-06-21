'use client';

import React, { useState } from 'react';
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
import { useQuery, useQueryClient } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import taxRateApi from '@/data/api/fs-manager/static-data/tax-rates-api';
import axios, { AxiosResponse, isAxiosError } from 'axios';
import priceListEntryTypeApi from '@/data/api/fs-manager/static-data/entry-types-api';
import cn from '@/utils/class-names';
import SwitchComponent from '@/components/ui/switch-component';
import { useModal } from '@/app/shared/modal-views/use-modal';
import AlertComponent from '@/components/alert';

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
  const createPriceListItem =
    priceListId && store.getPriceListById(priceListId);

  // Fetch classes
  useQuery('fetch-all-classes', classApi.getAll, {
    onSuccess: (data) => {
      classesStore.setClasses(data.data);
    },
    onError: (error) => {
      classesStore.setClassError(error);
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
    cacheTime: 1000 * 60 * 10,
  });

  const onSubmit: SubmitHandler<AddPriceListItemInput> = async (data) => {
    try {
      if (item) {
        // Update price List
        const payload = { ...data } as any;
        const response = await priceListItemApi.update(item?.id, payload);
        store.updatePriceListItem(response.data);
        onClose(false);
        // Invalidate price list items
        queryClient.invalidateQueries('price-list-items');
        toast.success('Artikel erfolgreich bearbeitet!');
      } else {
        // Create price list
        const payload = { ...data } as any;
        const response = await priceListItemApi.create(payload);
        store.addPriceListItem(response.data);
        onClose(false);
        // Invalidate price list items
        queryClient.invalidateQueries('price-list-items');
        toast.success('Artikel erfolgreich angelegt!');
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
          toast.error(
            error.response?.data?.message ||
              'Ein unbekannter Fehler ist aufgetreten. Bitte versuche es erneut.'
          );
        }
      } else {
        toast.error('Es ist ein Fehler aufgetreten. Probiere es noch einmal.');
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
  const priceListItems =
    queryClient.getQueryData<AxiosResponse<TPriceListItem[]>>(
      'price-list-items'
    );

  // Fetch tax rates
  const taxRateQuery = useQuery('fetch-all-tax-rates', taxRateApi.getAll, {
    onSuccess: (data) =>
      setValue('tax_rate_id', data.data.find((x) => x.rate === 19)?.id, {
        shouldValidate: true,
      }),
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            error.message
        );
      } else toast.error('Fehler beim Abrufen der Steuersätze');
    },
    refetchOnWindowFocus: true,
    cacheTime: 1000 * 60 * 10,
    // Retry failed requests up to 3 times with exponential delay
    retry: 1,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  // Fetch entry types
  const entryTypesQuery = useQuery(
    'fetch-all-entry-types',
    priceListEntryTypeApi.getAll,
    {
      onError: (error) => {
        if (axios.isAxiosError(error)) {
          toast.error(
            error.response?.data?.message ||
              error.response?.data?.msg ||
              error.message
          );
        } else toast.error('Fehler beim Abrufen der Einträge');
      },
      cacheTime: 1000 * 60 * 10,
      refetchOnWindowFocus: true,
      // Retry failed requests up to 3 times with exponential delay
      retry: 1,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
    }
  );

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
    const selectedClassId = control._formValues?.class_id;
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
