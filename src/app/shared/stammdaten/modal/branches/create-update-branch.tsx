'use client';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import useCountriesStore from 'store/countries-store';
import {
  addBrachInput,
  addBranchSchema,
} from '@/utils/validators/branch-schema';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import { useMutation, useQuery } from 'react-query';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import compareObjects from '@/utils/compare-objects';
import SwitchComponent from '@/components/ui/switch-component';
import { externalAPI } from '@/utils/api';
import React from 'react';
import AutocompleteInput from '@/components/ui/autocomplete';
import { QUERY_KEYS } from '@/config/query-config';

interface ICreateUpdateBranchForm {
  branch?: TBranch;
  onClose?: VoidFunction;
}
export default function CreateUpdateBranchForm(props: ICreateUpdateBranchForm) {
  const store = useBranchStore();
  const router = useRouter();
  const countryStore = useCountriesStore();

  useQuery(QUERY_KEYS.COUNTRIES, externalAPI.getCountries, {
    onSuccess: (data) => countryStore.setCountries(data.data as any),
    onError: () => {
      toast.error(
        <Text as="b" className="font-semibold">
          Fehler beim Abrufen von Ländern
        </Text>
      );
    },
  });

  // Use to make api post request to crate new branch
  const createMutation = useMutation(branchApi.create);

  // Use to make api post request to update branch
  const updateMutation = useMutation(
    ({ id, data }: { id: string; data: Partial<TBranch> }) =>
      branchApi.update(id, data)
  );

  const onSubmit: SubmitHandler<addBrachInput> = async (data) => {
    try {
      if (!props.branch) {
        const res = await createMutation.mutateAsync(data);
        store.addBranch(res.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.stammdaten.branches.index);
        toast.success(
          <Text as="b" className="font-semibold">
            Filiale erfolgreich erstellt!
          </Text>
        );
      } else {
        // @ts-ignore
        const update = compareObjects(props.branch, data);
        const response = await updateMutation.mutateAsync({
          id: props.branch.id,
          data: update,
        });
        store.updateBranch(response?.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.stammdaten.branches.index);
        toast.success(
          <Text as="b" className="font-semibold">
            Filiale erfolgreich aktualisiert!
          </Text>
        );
      }
    } catch (error: any) {
      toast.error(
        <Text as="b" className="font-semibold">
          Fehler beim Aktualisieren der Filiale! Erneut versuchen
        </Text>
      );
    }
  };

  const defaultValue = {
    name: props.branch?.name || '',
    address: props.branch?.address || '',
    postcode: props.branch?.postcode || '',
    city: props.branch?.city || '',
    country: props.branch?.country || 'Deutschland',
    is_active: props.branch?.is_active || false,
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {props.branch ? 'Filiale bearbeiten' : 'Neue Filiale hinzufügen'}
      </Title>
      <Form<addBrachInput>
        validationSchema={addBranchSchema}
        resetValues={{}}
        onSubmit={onSubmit}
        useFormProps={{ mode: 'all' }}
        defaultValues={defaultValue}
      >
        {({
          register,
          control,
          formState: { errors, isSubmitting, isDirty, isValid },
        }) => {
          const isDisabled = Boolean(isDirty && isValid);
          return (
            <>
              <BranchForm
                control={control}
                register={register}
                errors={errors}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="outline"
                  onClick={() =>
                    props.onClose
                      ? props.onClose()
                      : router.push(routes.fsManager.stammdaten.branches.index)
                  }
                >
                  Abbrechen
                </Button>
                <Button
                  type="submit"
                  isLoading={
                    createMutation.isLoading ||
                    updateMutation.isLoading ||
                    isSubmitting
                  }
                  disabled={!isDisabled}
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
                  Filiale anlegen
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}

export function BranchForm({ register, control, errors }: any) {
  const store = useCountriesStore();

  const countryOption = React.useMemo(() => {
    return store.countries.length
      ? store.countries.map((country) => ({
          value: country.translations.deu.common,
          name: country.translations.deu.common,
          flag: country.flags.png,
        }))
      : [];
  }, [store.countries]);

  return (
    <div className="flex flex-col gap-4 text-gray-700">
      <Input
        autoComplete="off"
        type="text"
        label="Name"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Name der Niederlassung"
        {...register('name')}
        error={errors?.name?.message}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Straße, Nr."
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Adresse der Niederlassung"
        {...register('address')}
        error={errors?.address?.message}
      />
      <div className="flex flex-col gap-4 xs:flex-row xs:items-center">
        <Input
          autoComplete="off"
          type="number"
          maxLength={5}
          max={5}
          label="Postleitzahl"
          placeholder="Postleitzahl eingeben"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('postcode')}
          error={errors?.postcode?.message}
          className="flex-grow"
        />
        <Input
          autoComplete="off"
          type="text"
          label="Stadt"
          placeholder="Stadt eingeben"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('city')}
          error={errors?.city?.message}
          className="flex-grow"
        />
      </div>
      <Controller
        control={control}
        name="country"
        render={({ field: { onChange, value, onBlur } }) => (
          <AutocompleteInput
            name="country"
            label="Land"
            placeholder="Land auswählen"
            options={countryOption}
            onInputChange={onChange}
            defaultInputValue={value}
            value={value}
            onBlur={onBlur}
            errorMessage={errors?.country?.message as string}
            returnType="string"
          />
        )}
      />

      <Controller
        name="is_active"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            name="is_active"
            value={value}
            onChange={onChange}
            className="mt-5"
            defaultSelected={value}
            onBlur={onBlur}
          >
            Aktiv
          </SwitchComponent>
        )}
      />
    </div>
  );
}
