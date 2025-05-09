'use client';

import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import {
  SubmitHandler,
  Controller,
  useForm,
  FormProvider,
} from 'react-hook-form';
import { PiEnvelopeSimple } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import Spinner from '@/components/ui/spinner';
import FormGroup from '@/app/shared/form-group';
import FormFooter from '@/components/form-footer';
import {
  defaultValues,
  personalInfoFormSchema,
  PersonalInfoFormTypes,
} from '@/utils/validators/personal-info.schema';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { NumberInput } from 'rizzui';
import { useSession } from 'next-auth/react';
import { useQuery } from 'react-query';
import userApi from '@/data/api/general/user-api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import { DatePicker } from '@/components/ui/datepicker';
import de from 'date-fns/locale/de';
import { registerLocale } from 'react-datepicker';
import { salutationOption } from '@/app/(dashboard)/fs-manager/fahrlehrer/create-edit/components/form-select-data';
import { getSelectOptions } from '@/utils/format-select-options';
import { AddressAutofill } from '@mapbox/search-js-react';
import { AddressData } from '@/utils/api/types';
import React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import compareObjects from '@/utils/compare-objects';
import { UserCreateInput } from '@/data/api/helper/user';
registerLocale('de', de);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <Spinner />,
  }
);
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <Spinner />,
});

export default function PersonalInfoView() {
  const session = useSession();
  const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;

  const user: any = useQuery({
    queryKey: session.data?.user.id,
    queryFn: () => userApi.getOne(session.data?.user.id ?? ''),
    onError: () => toast.error('Fehler beim Laden von Benutzerdaten'),
    onSuccess: (data) => methods.reset(defaultValues(data.data)),
    enabled: !!session.data?.user.id,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    cacheTime: Infinity,
  });

  const methods = useForm<PersonalInfoFormTypes>({
    resolver: zodResolver(personalInfoFormSchema),
    defaultValues: user.data?.data ? defaultValues(user.data.data) : undefined,
    mode: 'all',
  });

  const onSubmit: SubmitHandler<PersonalInfoFormTypes> = async (data) => {
    try {
      let comparedObj = compareObjects(defaultValues(user?.data?.data), data);
      if (comparedObj.birthday)
        comparedObj.birthday =
          comparedObj.birthday.toISOString() as unknown as any;

      const payload: Partial<UserCreateInput> = comparedObj as any;

      const response = await userApi.update(
        user.data?.data.id as string,
        payload
      );

      await session.update({
        user: {
          ...session.data?.user,
          ...response.data,
        },
      });

      methods.reset(defaultValues(response.data));

      toast.success(<Text as="b">Erfolgreich gespeichert!</Text>);
    } catch (error) {
      toast.error('Fehler beim Speichern von Daten');
    }
  };

  const salutationOptions = getSelectOptions(
    salutationOption,
    'value',
    'value'
  );

  if (user.isLoading) {
    return (
      <LoadingSpinner
        className={'h-full w-full'}
        label="Daten werden geladen..."
      />
    );
  }

  if (user.isError) {
    return <ApiError error={user.error as any} retry={user.refetch} />;
  }

  return (
    <FormProvider {...methods}>
      <form className="@container" onSubmit={methods.handleSubmit(onSubmit)}>
        <FormGroup
          title="Persönliche Informationen"
          description="Aktualisiere dein Foto und deine persönlichen Daten hier"
          className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
        />

        <div className="mb-10 grid gap-7 divide-y divide-dashed divide-gray-200 @2xl:gap-9 @3xl:gap-11">
          <FormGroup
            title="Anrede"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="salutation"
              render={({ field: { value, onChange, onBlur } }) => (
                <SelectDropdown
                  returnType="string"
                  name="salutation"
                  onBlur={onBlur}
                  placeholder="Anrede auswählen"
                  options={salutationOptions}
                  value={value}
                  onChange={onChange}
                  selectedKeys={value}
                  errorMessage={
                    methods.formState.errors?.salutation?.message as string
                  }
                  className="col-span-full"
                />
              )}
            />
          </FormGroup>

          <FormGroup
            title="Name"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              placeholder="Vorname"
              {...methods.register('first_name')}
              error={methods.formState.errors.first_name?.message}
              className="flex-grow"
            />
            <Input
              placeholder="Nachname"
              {...methods.register('last_name')}
              error={methods.formState.errors.last_name?.message}
              className="flex-grow"
            />
          </FormGroup>

          <FormGroup
            title="Dein Foto"
            description="Dies wird in deinem Profil angezeigt."
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <div className="flex flex-col gap-6 @container @3xl:col-span-2">
              <AvatarUpload
                name="image"
                setValue={methods.setValue}
                getValues={methods.getValues}
                error={methods.formState.errors?.image?.message as string}
              />
            </div>
          </FormGroup>

          <FormGroup
            title="E-Mail Adresse"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Input
              className="col-span-full"
              prefix={<PiEnvelopeSimple className="h-6 w-6 text-gray-500" />}
              type="email"
              placeholder="maxwell.schmidt@beispiel.de"
              {...methods.register('email')}
              error={methods.formState.errors.email?.message}
            />
          </FormGroup>

          <FormGroup
            title="Geburtsdatum"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              name="birthday"
              control={methods.control}
              render={({ field: { value, onChange, onBlur } }) => {
                return (
                  <div className="col-span-full">
                    <DatePicker
                      locale={'de'}
                      selected={value}
                      placeholderText="Datum auswählen"
                      dateFormat="dd.MM.yyyy"
                      onChange={onChange}
                      onBlur={onBlur}
                      showYearDropdown
                      scrollableYearDropdown
                      showMonthDropdown
                      scrollableMonthYearDropdown
                      yearDropdownItemNumber={40}
                      maxDate={
                        new Date(
                          new Date().setFullYear(new Date().getFullYear() - 10)
                        )
                      }
                      error={
                        methods.formState.errors.birthday?.message as string
                      }
                    />
                  </div>
                );
              }}
            />
          </FormGroup>

          <FormGroup
            title="Anschrift"
            description="Hier kannst du deine Adresse aktualisieren"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            {/* @ts-ignore */}
            <AddressAutofill
              options={{
                language: 'de',
                country: 'DE',
              }}
              onRetrieve={(d) => {
                const selectedStreet = d.features[0].properties as AddressData;
                methods.setValue('postcode', selectedStreet.postcode);
                methods.setValue('city', selectedStreet.place);
                methods.setValue('country', selectedStreet.country);
              }}
              accessToken={accessToken}
            >
              <Input
                autoComplete="street-address"
                placeholder="Suchen..."
                {...methods.register('address')}
                error={methods.formState.errors.address?.message as string}
              />
            </AddressAutofill>
            <Input
              type="text"
              placeholder="Postleitzahl eingeben"
              {...methods.register('postcode')}
              error={methods.formState.errors.email?.message}
            />
            <Input
              type="text"
              placeholder="Stadt eingeben"
              {...methods.register('city')}
              error={methods.formState.errors.email?.message}
            />
            <Input
              type="text"
              autoComplete="none"
              placeholder="Land eingeben"
              {...methods.register('country')}
              error={methods.formState.errors.country?.message as string}
            />
          </FormGroup>

          <FormGroup
            title="Rolle"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="roles"
              render={({ field: { value, onChange, onBlur } }) => (
                <SelectDropdown
                  returnType="string"
                  name="roles"
                  placeholder="Rolle auswählen"
                  options={[]}
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  selectedKeys={value}
                  errorMessage={
                    methods.formState.errors?.salutation?.message as string
                  }
                  className="col-span-full"
                />
              )}
            />
          </FormGroup>

          <FormGroup
            title="Telefonnummer"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="phone"
              render={({ field: { onChange, value, onBlur } }) => (
                <NumberInput
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  className="col-span-full"
                  formatType="pattern"
                  format="+49 (####) ########"
                  allowEmptyFormatting
                  mask="_"
                  customInput={Input as React.ComponentType<unknown>}
                />
              )}
            />
          </FormGroup>

          <FormGroup
            title="Bio"
            className="pt-7 @2xl:pt-9 @3xl:grid-cols-12 @3xl:pt-11"
          >
            <Controller
              control={methods.control}
              name="bio"
              render={({ field: { onChange, value, onBlur } }) => (
                <QuillEditor
                  value={value}
                  onBlur={onBlur}
                  onChange={onChange}
                  className="@3xl:col-span-2 [&>.ql-container_.ql-editor]:min-h-[100px]"
                  labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
                  error={methods.formState.errors?.bio?.message as string}
                />
              )}
            />
          </FormGroup>
        </div>
        <FormFooter
          isDisabled={
            !Boolean(methods.formState.isDirty && methods.formState.isValid)
          }
          isLoading={methods.formState.isSubmitting}
          altBtnText="Abbrechen"
          submitBtnText="Speichern"
        />
      </form>
    </FormProvider>
  );
}
