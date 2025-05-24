'use client';

import React, { useState } from 'react';
import { SubmitHandler, Controller } from 'react-hook-form';
import { PiDesktop } from 'react-icons/pi';
import cn from '@/utils/class-names';
import { Form } from '@/components/ui/form';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { ProfileHeader } from './profile-settings';
import { Password } from '@/components/ui/password';
import HorizontalFormBlockWrapper from './horiozontal-block';
import {
  passwordFormSchema,
  PasswordFormTypes,
} from '@/utils/validators/password-settings.schema';
import { useQuery } from 'react-query';
import userApi from '@/data/api/general/user-api';
import toast from 'react-hot-toast';
import { signOut, useSession } from 'next-auth/react';
import { TUser } from '@/data/api/helper/user';
import { useCustomModal } from '../modal-views/use-custom-modal';
import AlertComponent from '@/components/alert';
import { useTheme } from 'next-themes';
import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export default function PasswordSettingsView() {
  // @ts-ignore
  const [reset, setReset] = useState({});
  const session = useSession();
  const { openModal } = useCustomModal();
  const theme = useTheme();

  const user = useQuery({
    queryKey: session.data?.user.id,
    queryFn: () => userApi.getOne(session.data?.user.id ?? ''),
    onError: () => toast.error('Fehler beim Laden von Benutzerdaten'),
    // onSuccess: (data) => methods.reset(defaultValues(data.data)),
    enabled: !!session.data?.user.id,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    staleTime: Infinity,
    cacheTime: Infinity,
  });

  const onSubmit: SubmitHandler<PasswordFormTypes> = async (data) => {
    try {
      await userApi.resetPassword({
        current_password: data.currentPassword,
        new_password: data.newPassword,
      });

      toast.success(<Text as="b">Erfolgreich geändert!</Text>);

      setTimeout(() => {
        openModal({
          view: (
            <>
              <AlertComponent
                className="p-0"
                title="Wir loggen dich aus"
                description={
                  'Du wirst in Kürze abgemeldet werden. Bitte melde dich mit deinem neuen Passwort wieder an'
                }
              />
            </>
          ),
          isKeyboardDismissDisabled: true,
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        });

        setTimeout(async () => {
          await signOut({ redirect: true, callbackUrl: '/auth/signin' });
          await api.create('/auth/logout', {});
        }, 3000);
      }, 1000);
    } catch (error) {
      toast.error('Fehler bei der Änderung des Passworts');
    }
  };

  return (
    <>
      <Form<PasswordFormTypes>
        validationSchema={passwordFormSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        className="@container"
        useFormProps={{
          mode: 'onChange',
        }}
      >
        {({
          register,
          control,
          formState: { errors, isSubmitting, isDirty, isValid },
          getValues,
          reset,
        }) => {
          return (
            <>
              <ProfileHeader
                isVerified={!!user.data?.data.email_verified}
                url={user.data?.data.image?.url ?? ''}
                title={
                  user.data?.data.first_name &&
                  `${user.data?.data.first_name} ${
                    user.data?.data.middle_name ?? ''
                  } ${user.data?.data.last_name}`
                }
              />

              <div className="mx-auto w-full max-w-screen-2xl">
                <HorizontalFormBlockWrapper
                  title="Aktuelles Passwort"
                  titleClassName="text-base font-medium"
                >
                  <Password
                    autoComplete="off"
                    {...register('currentPassword')}
                    placeholder="Gib dein aktuelles Passwort ein"
                    error={errors.currentPassword?.message}
                  />
                </HorizontalFormBlockWrapper>

                <HorizontalFormBlockWrapper
                  title="Neues Passwort"
                  titleClassName="text-base font-medium"
                >
                  <Controller
                    control={control}
                    name="newPassword"
                    render={({ field: { onChange } }) => (
                      <Password
                        autoComplete="off"
                        placeholder="Gib dein neues Passwort ein"
                        helperText={
                          getValues('newPassword') &&
                          getValues('newPassword')?.length < 8 &&
                          'Dein aktuelles Passwort muss mehr als 8 Zeichen lang sein'
                        }
                        onChange={onChange}
                        error={errors.newPassword?.message}
                      />
                    )}
                  />
                </HorizontalFormBlockWrapper>

                <HorizontalFormBlockWrapper
                  title="Neues Passwort bestätigen"
                  titleClassName="text-base font-medium"
                >
                  <Controller
                    control={control}
                    name="confirmedPassword"
                    render={({ field: { onChange } }) => (
                      <Password
                        autoComplete="off"
                        placeholder="Neues Passwort bestätigen"
                        onChange={onChange}
                        error={errors.confirmedPassword?.message}
                      />
                    )}
                  />
                </HorizontalFormBlockWrapper>

                <div className="mt-6 flex w-auto items-center justify-end gap-3">
                  <Button
                    type="button"
                    onClick={() => reset()}
                    variant="outline"
                  >
                    Abbrechen
                  </Button>
                  <Button
                    isLoading={isSubmitting}
                    color="primary"
                    type="submit"
                    variant="solid"
                    disabled={!Boolean(isDirty && isValid)}
                  >
                    Passwort ändern
                  </Button>
                </div>
              </div>
            </>
          );
        }}
      </Form>
      <LoggedDevices user={user.data?.data as TUser} className="mt-10" />
    </>
  );
}

// Logged devices
function LoggedDevices({
  className,
  user,
}: {
  className?: string;
  user: TUser;
}) {
  return (
    <div className={cn('mx-auto w-full max-w-screen-2xl', className)}>
      <div className="border-b border-dashed border-gray-200">
        <Title as="h2" className="mb-3 text-xl font-bold text-gray-900">
          Wo du eingeloggt bist
        </Title>
        {user?.email && (
          <Text className="mb-6 text-sm text-gray-500">
            Wir benachrichtigen dich über {user.email}, wenn es ungewöhnliche
            Aktivität auf deinem Konto gibt.
          </Text>
        )}
      </div>
      <div className="flex items-center gap-6 border-b border-dashed border-gray-200 py-6">
        <PiDesktop className="h-7 w-7 text-gray-500" />
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Title
              as="h3"
              className="text-base font-medium text-gray-900 dark:text-gray-700"
            >
              2018 Macbook Pro 15-inch
            </Title>
            <Text
              as="span"
              className="relative hidden rounded-md border border-gray-200 py-1.5 pe-2.5 ps-5 text-xs font-semibold text-gray-900 before:absolute before:start-2.5 before:top-1/2 before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full before:bg-green sm:block"
            >
              Jetzt aktiv
            </Text>
          </div>
          <div className="flex items-center gap-2">
            <Text className="text-sm text-gray-500">Melbourne, Australia</Text>
            <span className="h-1 w-1 rounded-full bg-gray-600" />
            <Text className="text-sm text-gray-500">22 Jan at 4:20pm</Text>
          </div>
          <Text
            as="span"
            className="relative mt-2 inline-block rounded-md border border-gray-200 py-1.5 pe-2.5 ps-5 text-xs font-semibold text-gray-900 before:absolute before:start-2.5 before:top-1/2 before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full before:bg-green sm:hidden"
          >
            Jetzt aktiv
          </Text>
        </div>
      </div>
      <div className="flex items-center gap-6 py-6">
        <PiDesktop className="h-7 w-7 text-gray-500" />
        <div>
          <Title
            as="h3"
            className="mb-2 text-base font-medium text-gray-900 dark:text-gray-700"
          >
            2020 Macbook Air M1
          </Title>
          <div className="flex items-center gap-2">
            <Text className="text-sm text-gray-500">Melbourne, Australia</Text>
            <span className="h-1 w-1 rounded-full bg-gray-600" />
            <Text className="text-sm text-gray-500">22 Jan at 4:20pm</Text>
          </div>
        </div>
      </div>
    </div>
  );
}
