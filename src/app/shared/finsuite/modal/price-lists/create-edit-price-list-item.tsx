'use client';

import { useState } from 'react';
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
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { TPriceListEntryType, TTaxRate } from 'store/fs-manager/types';
import taxRateApi from '@/data/api/fs-manager/static-data/tax-rates-api';
import axios from 'axios';
import priceListEntryTypeApi from '@/data/api/fs-manager/static-data/entry-types-api';
import cn from '@/utils/class-names';
import SwitchComponent from '@/components/ui/switch-component';

export default function PriceListItemFormModalView({
  item,
  onClose,
  priceListId,
}: {
  item?: TPriceListItem;
  onClose: (value: boolean) => void;
  priceListId?: number;
}) {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const store = usePriceListStore();
  const classesStore = useClassStore();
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
  });

  const onSubmit: SubmitHandler<AddPriceListItemInput> = async (data) => {
    try {
      if (item) {
        // Update price List
        const payload = { ...data } as any;
        const response = await priceListItemApi.update(item?.id, payload);
        store.updatePriceListItem(response.data);
        onClose(false);
        toast.success('Artikel erfolgreich bearbeitet!');
      } else {
        // Create price list
        const payload = { ...data } as any;
        const response = await priceListItemApi.create(payload);
        store.addPriceListItem(response.data);
        onClose(false);
        toast.success('Artikel erfolgreich angelegt!');
      }
    } catch (error: any) {
      toast.error(error?.message);
    }
  };

  const defaultValues = {
    price_list_id: priceListId ?? item?.price_list_id,
    print_contract: item?.print_contract ?? false,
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
                  className={cn(
                    `w-auto ${
                      !isDisabled
                        ? 'bg-primary-lighter dark:bg-primary-light'
                        : 'bg-primary'
                    } ${
                      isDisabled && 'hover:bg-primary-dark'
                    } dark:text-gray-1000`
                  )}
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

export function PriceListForm({ register, control, errors }: any) {
  const classStore = useClassStore();
  const [taxRates, setTaxRates] = useState<TTaxRate[]>();
  const [entryTypes, setEntryTypes] = useState<TPriceListEntryType[]>();

  // Fetch tax rates
  useQuery('fetch-all-tax-rates', taxRateApi.getAll, {
    onSuccess: (data) => {
      setTaxRates(data.data);
    },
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
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  // Fetch entry types
  useQuery('fetch-all-entry-types', priceListEntryTypeApi.getAll, {
    onSuccess: (data) => {
      setEntryTypes(data.data);
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            error.message
        );
      } else toast.error('Fehler beim Abrufen der Einträge');
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  const classOptions = classStore.classes.map((item) => ({
    value: item.id,
    label: item.name,
    name: item.name,
    category: item.category,
  }));

  const taxRateOptions = taxRates?.map((rate) => ({
    value: rate.id,
    name: `${rate.rate.toFixed(2)}% - ${rate.description}`,
    label: `${rate.rate.toFixed(2)}% - ${rate.description}`,
  }));

  const entryTypeOptions = entryTypes?.map((entry) => ({
    value: entry.id,
    name: entry.name,
    label: entry.description,
  }));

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
            onBlur={onBlur}
            options={entryTypeOptions ?? []}
            onChange={(e) =>
              typeof e === 'string' && onChange(Number.parseInt(e))
            }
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
            onBlur={onBlur}
            onChange={(e) =>
              typeof e === 'string' && onChange(Number.parseInt(e))
            }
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
