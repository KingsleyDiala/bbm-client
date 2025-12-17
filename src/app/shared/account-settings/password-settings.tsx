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
import { useAuth } from '@/lib/auth-context';
import { TUser } from '@/data/api/helper/user';
import { useCustomModal } from '../modal-views/use-custom-modal';
import AlertComponent from '@/components/alert';
import { authApiHelper } from '@/data/api/helper/auth';
import { routes } from '@/config/routes';
import { useTranslations } from 'next-intl';

interface PasswordChangeError {
  field: string;
  message: string;
}

interface PasswordChangeResponse {
  status: string;
  message: string;
  errors?: PasswordChangeError[];
}

export default function PasswordSettingsView() {
  const t = useTranslations('common.account.settings.passwordSettings');
  const [reset, setReset] = useState({});
  const { user: authUser, logout } = useAuth();
  const { openModal, closeModal } = useCustomModal();

  const userId = authUser?.id;

  const user = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getOne(userId ?? ''),
    onError: () => toast.error(t('errors.loadUser')),
    enabled: !!userId,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    cacheTime: Infinity,
  });

  const handleLogoutAfterPasswordChange = async () => {
    try {
      // Clear any stored tokens
      if (typeof window !== 'undefined') {
        sessionStorage.clear();
      }

      // Use our auth context logout
      await logout();

      // Redirect to sign in page
      if (typeof window !== 'undefined') {
        window.location.href = routes.signIn;
      }
    } catch (error) {
      console.error('Error during logout:', error);
      // If logout fails, force redirect to clear everything
      if (typeof window !== 'undefined') {
        window.location.href = routes.signIn;
      }
    }
  };

  const onSubmit: SubmitHandler<PasswordFormTypes> = async (data) => {
    try {
      await authApiHelper.changePassword(
        data.currentPassword,
        data.newPassword
      );

      // Show logout notification modal
      openModal({
        view: (
          <AlertComponent
            className="p-0"
            title={t('changeSuccess')}
            description={t('changeSuccessDescription')}
          />
        ),
      });

      // Auto-logout after 3 seconds
      setTimeout(() => {
        closeModal();
        handleLogoutAfterPasswordChange();
      }, 3000);
    } catch (error: any) {
      console.error('Password change error:', error);

      // Handle different types of errors
      if (error?.response?.status === 429) {
        toast.error(t('errors.tooManyAttempts'));
      } else if (error?.response?.status === 401) {
        toast.error(t('errors.wrongPassword'));
      } else if (error?.response?.status === 400) {
        // Handle validation errors
        const responseData: PasswordChangeResponse = error.response.data;
        if (responseData.errors && responseData.errors.length > 0) {
          // Show specific validation errors
          responseData.errors.forEach((err) => {
            toast.error(`${err.field}: ${err.message}`);
          });
        } else {
          toast.error(responseData.message || t('errors.validationError'));
        }
      } else if (error?.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(t('errors.changePassword'));
      }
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
          mode: 'all',
          defaultValues: {
            confirmedPassword: '',
            currentPassword: '',
            newPassword: '',
          },
        }}
      >
        {({
          register,
          control,
          formState: { errors, isDirty, isValid, isSubmitting },
          getValues,
          reset,
        }) => {
          return (
            <>
              <ProfileHeader
                isVerified={!!user.data?.data.data.email_verified}
                url={user.data?.data.data.image?.url ?? ''}
                title={
                  user.data?.data.data.first_name &&
                  `${user.data?.data.data.first_name} ${
                    user.data?.data.data.middle_name ?? ''
                  } ${user.data?.data.data.last_name}`
                }
              />

              <div className="mx-auto w-full max-w-screen-2xl">
                <HorizontalFormBlockWrapper
                  title={t('sections.currentPassword.title')}
                  titleClassName="text-base font-medium"
                >
                  <Password
                    autoComplete="current-password"
                    {...register('currentPassword')}
                    placeholder={t('sections.currentPassword.placeholder')}
                    error={errors.currentPassword?.message}
                  />
                </HorizontalFormBlockWrapper>

                <HorizontalFormBlockWrapper
                  title={t('sections.newPassword.title')}
                  titleClassName="text-base font-medium"
                  description={t('sections.newPassword.description')}
                >
                  <div className="space-y-3">
                    <Controller
                      control={control}
                      name="newPassword"
                      render={({ field: { onChange, value } }) => (
                        <Password
                          autoComplete="new-password"
                          placeholder={t('sections.newPassword.placeholder')}
                          value={value}
                          onChange={onChange}
                          error={errors.newPassword?.message}
                        />
                      )}
                    />

                    {/* Password Requirements Display */}
                    <div className="rounded-md bg-gray-50 p-3 text-sm">
                      <Text className="mb-2 font-medium text-gray-700 dark:text-gray-300">
                        {t('sections.newPassword.requirements.title')}
                      </Text>
                      <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                        <li className="flex items-center gap-2">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              getValues('newPassword')?.length >= 8 &&
                                getValues('newPassword')?.length <= 128
                                ? 'bg-green-500'
                                : 'bg-gray-300'
                            )}
                          />
                          {t('sections.newPassword.requirements.length')}
                        </li>
                        <li className="flex items-center gap-2">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              /[A-Z]/.test(getValues('newPassword') || '')
                                ? 'bg-green-500'
                                : 'bg-gray-300'
                            )}
                          />
                          {t('sections.newPassword.requirements.uppercase')}
                        </li>
                        <li className="flex items-center gap-2">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              /[a-z]/.test(getValues('newPassword') || '')
                                ? 'bg-green-500'
                                : 'bg-gray-300'
                            )}
                          />
                          {t('sections.newPassword.requirements.lowercase')}
                        </li>
                        <li className="flex items-center gap-2">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              /\d/.test(getValues('newPassword') || '')
                                ? 'bg-green-500'
                                : 'bg-gray-300'
                            )}
                          />
                          {t('sections.newPassword.requirements.number')}
                        </li>
                        <li className="flex items-center gap-2">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              /[@$!%*?&]/.test(getValues('newPassword') || '')
                                ? 'bg-green-500'
                                : 'bg-gray-300'
                            )}
                          />
                          {t('sections.newPassword.requirements.special')}
                        </li>
                      </ul>
                    </div>
                  </div>
                </HorizontalFormBlockWrapper>

                <HorizontalFormBlockWrapper
                  title={t('sections.confirmPassword.title')}
                  titleClassName="text-base font-medium"
                >
                  <Controller
                    control={control}
                    name="confirmedPassword"
                    render={({ field: { onChange, value } }) => (
                      <Password
                        autoComplete="new-password"
                        placeholder={t('sections.confirmPassword.placeholder')}
                        value={value}
                        onChange={onChange}
                        error={errors.confirmedPassword?.message}
                      />
                    )}
                  />
                </HorizontalFormBlockWrapper>

                <div className="mt-6 flex w-auto items-center justify-end gap-3">
                  <Button
                    type="button"
                    onClick={() => {
                      reset();
                      setReset({});
                    }}
                    variant="outline"
                    disabled={isSubmitting || !isDirty}
                  >
                    {t('buttons.cancel')}
                  </Button>
                  <Button
                    isLoading={isSubmitting}
                    color="primary"
                    type="submit"
                    variant="solid"
                    disabled={!Boolean(isDirty && isValid) || isSubmitting}
                  >
                    {isSubmitting
                      ? t('buttons.changing')
                      : t('buttons.changePassword')}
                  </Button>
                </div>
              </div>
            </>
          );
        }}
      </Form>
      <LoggedDevices user={user.data?.data.data as TUser} className="mt-10" />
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
  const t = useTranslations(
    'common.account.settings.passwordSettings.loggedDevices'
  );

  return (
    <div className={cn('mx-auto w-full max-w-screen-2xl', className)}>
      <div className="border-b border-dashed border-gray-200">
        <Title as="h2" className="mb-3 text-xl font-bold text-gray-900">
          {t('title')}
        </Title>
        {user?.email && (
          <Text className="mb-6 text-sm text-gray-500">
            {t('notificationText', { email: user.email })}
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
              {t('activeNow')}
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
            {t('activeNow')}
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
