'use client';

import { PiXBold } from 'react-icons/pi';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  CreateUserInput,
  createUserSchema,
  UpdateUserInput,
  updateUserSchema,
} from '@/utils/validators/create-user.schema';
import { Title } from '@/components/ui/text';
import { NumberInput, Password } from 'rizzui';
import { DatePicker } from '@/components/ui/datepicker';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import { AddressAutofill } from '@mapbox/search-js-react';
import { AddressData } from '@/utils/api/types';
import dynamic from 'next/dynamic';
import Spinner from '@/components/ui/spinner';
import SimpleBar from 'simplebar-react';
import { cleanObject } from '@/utils/clean-object';
import { TUser, UserStatus } from '@/data/api/helper/user';
import userApi from '@/data/api/general/user-api';
import toast from 'react-hot-toast';
import { useQueryClient } from 'react-query';
import { parseISO } from 'date-fns';
import { salutationOption } from '@/app/(dashboard)/fs-manager/fahrlehrer/create-edit/components/form-select-data';
import compareObjects from '@/utils/compare-objects';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';
registerLocale('de', de);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <Spinner />,
  }
);

const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;

export default function CreateUser(props: { user?: TUser }) {
  const { closeModal } = useStackedModal();
  const queryClient = useQueryClient();

  const defaultValues = {
    active_since: props.user?.active_since
      ? typeof props.user.active_since === 'string'
        ? parseISO(props.user.active_since)
        : props.user.active_since
      : new Date(),
    first_name: props.user?.first_name ?? '',
    last_name: props.user?.last_name ?? '',
    middle_name: props.user?.middle_name ?? '',
    email: props.user?.email ?? '',
    phone: props.user?.phone ?? '',
    address: props.user?.address ?? '',
    postcode: props.user?.postcode ?? '',
    city: props.user?.city ?? '',
    country: props.user?.country ?? '',
    birthday: props.user?.birthday
      ? typeof props.user.birthday === 'string'
        ? parseISO(props.user.birthday)
        : props.user.birthday
      : undefined,
    roles: undefined,
    temporary_password: props.user?.temporary_password,
    salutation: props.user?.salutation ?? '',
    status: props.user?.status ?? '',
  };

  const onSubmit: SubmitHandler<CreateUserInput | UpdateUserInput> = async (
    data
  ) => {
    try {
      const payload = cleanObject(data);
      if (props.user) {
        const payload = compareObjects(defaultValues, data as any);
        await userApi.update(props.user.id, payload);
        toast.success('Benutzer erfolgreich aktualisiert');
      } else {
        await userApi.create(payload);
        toast.success('Benutzer erfolgreich angelegt');
      }
      await queryClient.invalidateQueries('users');
      closeModal();
    } catch (error) {
      toast.error(
        props.user
          ? 'Fehler beim Aktualisieren des Benutzers'
          : 'Fehler beim Anlegen des Benutzers'
      );
    }
  };

  const statusOptions = Object.values(UserStatus).map((x) => {
    return {
      name: x,
      value: x,
      key: x,
      label: x,
    };
  });

  return (
    <Form<CreateUserInput | UpdateUserInput>
      onSubmit={onSubmit}
      validationSchema={props.user ? updateUserSchema : createUserSchema}
      defaultValues={defaultValues}
      useFormProps={{
        mode: 'all',
      }}
    >
      {({
        register,
        control,
        setValue,
        formState: { errors, isValid, isSubmitting, isDirty },
      }) => {
        const isDisabled = !Boolean(isDirty && isValid);
        return (
          <>
            <div className="col-span-full flex items-center justify-between pb-3">
              <Title as="h3" className="font-semibold">
                Benutzer anlegen
              </Title>
              <ActionIcon size="sm" variant="text" onClick={closeModal}>
                <PiXBold className="h-auto w-5" />
              </ActionIcon>
            </div>
            <SimpleBar className="max-h-[calc(70vh)]">
              <div className="grid h-full w-full grid-cols-1 gap-6 pb-6 pt-4 @container md:grid-cols-2 [&_.rizzui-input-label]:font-medium [&_.rizzui-input-label]:text-gray-900">
                <Controller
                  name="salutation"
                  control={control}
                  render={({ field: { name, onChange, value, onBlur } }) => (
                    <SelectDropdown
                      options={salutationOption}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      name={name}
                      label="Anrede *"
                      returnType="string"
                      className="col-span-full"
                      errorMessage={errors?.salutation?.message}
                    />
                  )}
                />
                <Input
                  label="Vorname *"
                  placeholder="Vornamen eingeben"
                  {...register('first_name')}
                  error={errors.first_name?.message}
                />

                <Input
                  label="Mittlerer Name (optional)"
                  placeholder="Mittlerer Name eingeben"
                  {...register('middle_name')}
                  error={errors.middle_name?.message}
                />

                <Input
                  label="Nachname *"
                  className="col-span-full"
                  placeholder="Nachname eingeben"
                  {...register('last_name')}
                  error={errors.last_name?.message}
                />

                <Input
                  label="E-Mail *"
                  autoComplete="off"
                  autoSave="off"
                  placeholder="E-Mail Adresse des Benutzers eingeben"
                  className="col-span-full"
                  {...register('email')}
                  error={errors.email?.message}
                />

                <Controller
                  control={control}
                  name="phone"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <NumberInput
                      autoComplete="off"
                      autoSave="off"
                      onChange={onChange}
                      className="col-span-full"
                      onBlur={onBlur}
                      value={value}
                      formatType="pattern"
                      format="+49 (####) ########"
                      allowEmptyFormatting
                      mask="_"
                      customInput={Input as React.ComponentType<unknown>}
                      {...{ label: 'Telefon (optional)' }}
                    />
                  )}
                />

                {/* @ts-ignore */}
                <AddressAutofill
                  options={{
                    language: 'de',
                    country: 'DE',
                  }}
                  onRetrieve={(d) => {
                    const selectedStreet = d.features[0]
                      .properties as AddressData;
                    setValue('postcode', selectedStreet.postcode);
                    setValue('city', selectedStreet.place);
                    setValue('country', selectedStreet.country);
                  }}
                  accessToken={accessToken}
                >
                  <Input
                    autoComplete="street-address"
                    placeholder="Straße, Hausnummer Suchen..."
                    label="Straße und Hausnummer (optional)"
                    {...register('address')}
                    error={errors.address?.message as string}
                  />
                </AddressAutofill>
                <Input
                  type="text"
                  autoComplete="off"
                  autoSave="off"
                  placeholder="Postleitzahl eingeben"
                  label="Postleitzahl (optional)"
                  {...register('postcode')}
                  error={errors.postcode?.message}
                />
                <Input
                  type="text"
                  autoComplete="off"
                  autoSave="off"
                  placeholder="Stadt eingeben"
                  label="Stadt (optional)"
                  {...register('city')}
                  error={errors.city?.message}
                />
                <Input
                  type="text"
                  autoComplete="off"
                  autoSave="off"
                  label="Land (optional)"
                  placeholder="Land eingeben"
                  {...register('country')}
                  error={errors.country?.message as string}
                />

                <Controller
                  name="birthday"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => {
                    return (
                      <div className="col-span-full">
                        <DatePicker
                          locale={'de'}
                          selected={value}
                          placeholderText="Datum auswählen"
                          dateFormat="dd.MM.yyyy"
                          label="Geburtsdatum *"
                          onChange={onChange}
                          onBlur={onBlur}
                          showYearDropdown
                          scrollableYearDropdown
                          showMonthDropdown
                          scrollableMonthYearDropdown
                          yearDropdownItemNumber={40}
                          maxDate={
                            new Date(
                              new Date().setFullYear(
                                new Date().getFullYear() - 10
                              )
                            )
                          }
                          error={errors.birthday?.message as string}
                        />
                      </div>
                    );
                  }}
                />

                <Controller
                  name="roles"
                  control={control}
                  render={({ field: { name, onChange, value, onBlur } }) => (
                    <SelectDropdown
                      options={[]}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      name={name}
                      label="Rolle *"
                      className="col-span-full"
                      errorMessage={errors?.roles?.message}
                    />
                  )}
                />

                <Controller
                  name="status"
                  control={control}
                  render={({ field: { name, onChange, value, onBlur } }) => (
                    <SelectDropdown
                      options={statusOptions}
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      name={name}
                      label="Status *"
                      returnType="string"
                      errorMessage={errors?.status?.message}
                    />
                  )}
                />

                <Controller
                  name="active_since"
                  control={control}
                  render={({ field: { onBlur, onChange, value } }) => (
                    <div className="w-full">
                      <DatePicker
                        locale={'de'}
                        selected={value}
                        placeholderText="Datum auswählen"
                        dateFormat="dd.MM.yyyy"
                        onChange={onChange}
                        label="Aktiv ab *"
                        onBlur={onBlur}
                        showYearDropdown
                        className="w-full"
                        scrollableYearDropdown
                        showMonthDropdown
                        scrollableMonthYearDropdown
                        yearDropdownItemNumber={40}
                        error={errors.active_since?.message as string}
                      />
                    </div>
                  )}
                />

                <Password
                  autoComplete="off"
                  {...register('temporary_password')}
                  label="Passwort *"
                  autoSave="off"
                  autoCorrect="off"
                  helperText="Achtung: dieses Passwort ist vorübergehend und muss bei der ersten Anmeldung geändert werden."
                  className="col-span-full"
                  placeholder="Ein Passwort für den Benutzer eingeben"
                  error={errors.temporary_password?.message}
                />
              </div>
            </SimpleBar>

            <div className="col-span-full flex w-full items-center justify-end gap-4 border-t-1 border-gray-200 pt-5">
              <Button variant="outline" onClick={closeModal}>
                Abbrechen
              </Button>
              <Button
                type="submit"
                disabled={isDisabled}
                isLoading={isSubmitting}
                color="primary"
              >
                Speichern
              </Button>
            </div>
          </>
        );
      }}
    </Form>
  );
}
