'use client';

import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Text, Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import useCountriesStore from 'store/countries-store';
import { addTuvInput, createAddTuvSchema } from '@/utils/validators/tuv-schema';
import useTuvStore from 'store/fs-manager/master-data/tuv-store';
import { useMutation, useQuery } from '@tanstack/react-query';
import { TTuv, tuvsData } from '@/data/api/helper/fahrschule/tuv';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import SwitchComponent from '@/components/ui/switch-component';
import AutocompleteInput from '@/components/ui/autocomplete';
import { externalAPI } from '@/utils/api';
import React, { useEffect } from 'react';
import compareObjects from '@/utils/compare-objects';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface CreateUpdateTuvModalViewProps {
  tuv?: TTuv;
  onClose?: VoidFunction;
}
export default function CreateUpdateTuvModalView(
  props: CreateUpdateTuvModalViewProps
) {
  const store = useTuvStore();
  const router = useRouter();
  const countryStore = useCountriesStore();
  const tForm = useTranslations('forms');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  const defaultValues = {
    name: props.tuv?.name ?? '',
    address: props.tuv?.address ?? '',
    postcode: props.tuv?.postcode ?? null,
    city: props.tuv?.city ?? '',
    country: props.tuv?.country ?? 'Deutschland',
    is_active: props.tuv?.is_active === undefined ? true : props.tuv.is_active,
  };

  // Use to make api post request to crate new tuv
  const createMutate = useMutation({ mutationFn: tuvsData.create });
  const updateMutate = useMutation({ mutationFn: tuvsData.update });

  // Fetch countries
  const countriesQuery = useQuery({
    queryKey: [QUERY_KEYS.COUNTRIES],
    queryFn: () => externalAPI.getCountries(),
  });

  // Handle countries success
  useEffect(() => {
    if (countriesQuery.data) {
      countryStore.setCountries(countriesQuery.data as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countriesQuery.data]);

  // Handle countries error
  useEffect(() => {
    if (countriesQuery.error) {
      showError('Fehler beim Abrufen von Ländern', { title: tCommon('error') });
    }
  }, [countriesQuery.error, showError, tCommon]);

  const onSubmit: SubmitHandler<addTuvInput> = async (data) => {
    if (!props.tuv) {
      try {
        const res = await createMutate.mutateAsync(data);
        store.addTuv(res.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.tuv.index);
        toast.success(
          <Text as="b" className="font-semibold">
            TÜV erfolgreich hinzugefügt!
          </Text>
        );
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          'Fehler beim Erstellen der TÜV! Erneut versuchen';
        showError(errorMessage, { title: tCommon('error') });
      }
    } else {
      try {
        const payload = compareObjects(defaultValues, data);
        const res = await updateMutate.mutateAsync({
          ...payload,
          id: props.tuv.id,
        });
        store.updateTuv(res.data);
        props.onClose
          ? props.onClose()
          : router.push(routes.fsManager.masterData.tuv.index);
        toast.success(
          <Text as="b" className="font-semibold">
            TÜV erfolgreich aktualisiert!
          </Text>
        );
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message ||
          'Fehler beim Aktualisieren der TÜV! Erneut versuchen';
        showError(errorMessage, { title: tCommon('error') });
      }
    }
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        TÜV-Filiale hinzufügen
      </Title>
      <Form<addTuvInput>
        validationSchema={createAddTuvSchema(tForm)}
        resetValues={{}}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({
          register,
          control,
          formState: { errors, isSubmitting, isValid, isDirty },
        }) => {
          const isDisabled = Boolean(isDirty && isValid);
          return (
            <>
              <TuvForm control={control} register={register} errors={errors} />
              <div className="mt-6 flex justify-end gap-3 border-t-1 pt-3">
                <Button
                  className="w-auto"
                  variant="outline"
                  onClick={() =>
                    props.onClose
                      ? props.onClose()
                      : router.push(routes.fsManager.masterData.tuv.index)
                  }
                >
                  Abbrechen
                </Button>
                <Button
                  color="primary"
                  type="submit"
                  isLoading={
                    createMutate.isPending ||
                    updateMutate.isPending ||
                    isSubmitting
                  }
                  disabled={!isDisabled}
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

export function TuvForm({ register, control, errors }: any) {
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
    <div className="flex flex-col gap-5 text-gray-700">
      <Input
        autoComplete="off"
        type="text"
        label="Name"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="TÜV Name"
        {...register('name')}
        error={errors?.name?.message}
        maxLength={50}
      />
      <Input
        autoComplete="off"
        type="text"
        label="Adresse"
        labelClassName="text-sm font-medium text-gray-900"
        placeholder="Tuv Adresse"
        {...register('address')}
        error={errors?.address?.message}
        maxLength={80}
      />
      <div className="flex flex-col gap-4 xs:flex-row xs:items-center">
        <Input
          autoComplete="off"
          type="number"
          label="Postleitzahl"
          placeholder="Postleitzahl"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('postcode')}
          error={errors?.postcode?.message}
          className="flex-grow"
          maxLength={5}
        />
        <Input
          autoComplete="off"
          type="text"
          label="Stadt"
          placeholder="Stadt"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('city')}
          error={errors?.city?.message}
          className="flex-grow"
          maxLength={30}
        />
      </div>
      <Controller
        control={control}
        name="country"
        render={({ field: { onChange, value, onBlur } }) => (
          <AutocompleteInput
            name="country"
            label="Land"
            onBlur={onBlur}
            placeholder="Land auswählen"
            options={countryOption}
            onInputChange={onChange}
            defaultInputValue={value}
            returnType="string"
            value={value}
            onClear={() => onChange('')}
            errorMessage={errors?.country?.message}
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
            checked={value}
            onChange={onChange}
            onBlur={onBlur}
            defaultSelected={value}
          >
            Aktiv
          </SwitchComponent>
        )}
      />
    </div>
  );
}
