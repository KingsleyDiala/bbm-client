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
  addPriceListSchema,
  AddPriceListInput,
} from '@/utils/validators/price-list-schema';
import { Switch } from '@/components/ui/switch';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import usePriceListStore, {
  TPriceList,
} from 'store/fs-manager/finsuite/price-list-store';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';

export default function PriceListFormModalView({
  priceList,
}: {
  priceList?: TPriceList;
}) {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const store = usePriceListStore();
  const router = useRouter();

  const onSubmit: SubmitHandler<AddPriceListInput> = async (data) => {
    try {
      setLoading(true);
      // Delete temporarily
      delete data.copy_price_list;
      if (priceList) {
        // Update price List
        const payload = {
          ...data,
        };
        // @ts-ignore
        const response = await priceListApi.update(priceList.id, payload);
        if (response.data.is_standard) {
          const newPriceLists = store.priceLists.map((x) => ({
            ...x,
            is_standard: false,
          }));
          store.setPriceLists(newPriceLists);
        }
        store.updatePriceList(response.data);
        router.push(routes.fsManager.finSuite.priceList.index);
        toast.success('Preisliste erfolgreich bearbeitet!');
      } else {
        // Create price list
        const response = await priceListApi.create(data);
        store.addPriceList(response.data);
        router.push(routes.fsManager.finSuite.priceList.index);
        toast.success('Preisliste erfolgreich angelegt!');
      }
      setLoading(false);
    } catch (error: any) {
      toast.error(error?.message);
      setLoading(false);
    }
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {priceList ? `${priceList.name} bearbeiten` : 'Preisliste anlegen'}
      </Title>
      <Form<AddPriceListInput>
        validationSchema={addPriceListSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={{
          is_standard: priceList?.is_standard || false,
          name: priceList?.name || '',
        }}
      >
        {({
          register,
          control,
          formState: { errors, isDirty, isValid, isSubmitting },
        }) => {
          const disabled = Boolean(isValid && isDirty);
          return (
            <>
              <PriceListForm
                control={control}
                register={register}
                errors={errors}
                priceList={priceList}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="flat"
                  onClick={() =>
                    router.push(routes.fsManager.finSuite.priceList.index)
                  }
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!disabled}
                  className={`w-auto bg-primary hover:bg-primary-dark dark:text-gray-1000 ${
                    !disabled && 'bg-primary-lighter hover:bg-primary-lighter'
                  }`}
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

export function PriceListForm({ register, control, errors, priceList }: any) {
  const store = usePriceListStore();
  const options = store.priceLists.map((item) => ({
    value: item.id,
    label: item.name,
    name: item.name,
  }));

  return (
    <div className="flex flex-col gap-4 text-gray-700">
      <Controller
        control={control}
        name="copy_price_list"
        render={({ field: { onChange, value } }) => (
          <Select
            name="copy_price_list"
            label="Daten übertragen"
            placeholder="Preisliste auswählen"
            options={options}
            onChange={(e: any) => onChange(Number.parseInt(e))}
            value={value}
            errorMessage={errors?.copy_price_list?.message as string}
            returnType="string"
            isDisabled={Boolean(priceList)}
          />
        )}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Name *"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Name der Preisliste"
        {...register('name')}
        error={errors?.name?.message}
      />

      <Controller
        name="is_standard"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Switch
            name="is_standard"
            label="Als Standard einstellen"
            value={value}
            checked={value}
            onChange={onChange}
            switchClassName="dark:border-gray-400"
            handlerClassName="dark:bg-gray-400"
            className=""
            variant="flat"
            disabled={Boolean(priceList?.archived_at)}
          />
        )}
      />
    </div>
  );
}
