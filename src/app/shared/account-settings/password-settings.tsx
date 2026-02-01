'use client';

import React, { useState } from 'react';
import { SubmitHandler, Controller } from 'react-hook-form';
import { PiWarning } from 'react-icons/pi';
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
import { useQuery } from '@tanstack/react-query';
import userApi from '@/data/api/general/user-api';
import { useAuth } from '@/lib/auth-context';
import { TUser } from '@/data/api/helper/user';
import { useCustomModal } from '../modal-views/use-custom-modal';
import AlertComponent from '@/components/alert';
import { authApiHelper } from '@/data/api/helper/auth';
import { routes } from '@/config/routes';
import { useTranslations } from 'next-intl';
import { useActiveSessions } from '@/hooks/use-active-sessions';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';
import { SessionCard } from '@/components/session-card';
import { SessionCardSkeletonList } from '@/components/session-card-skeleton';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
  const { showError } = useFeedbackModal();

  const userId = authUser?.id;

  const user = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getOne(userId ?? ''),
    enabled: !!userId,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (user.error) {
      showError(t('errors.loadUser'), { title: t('errors.error') });
    }
  }, [user.error, t, showError]);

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
        showError(t('errors.tooManyAttempts'), { title: t('errors.error') });
      } else if (error?.response?.status === 401) {
        showError(t('errors.wrongPassword'), { title: t('errors.error') });
      } else if (error?.response?.status === 400) {
        // Handle validation errors
        const responseData: PasswordChangeResponse = error.response.data;
        if (responseData.errors && responseData.errors.length > 0) {
          // Show specific validation errors
          responseData.errors.forEach((err) => {
            showError(`${err.field}: ${err.message}`, {
              title: t('errors.error'),
            });
          });
        } else {
          showError(responseData.message || t('errors.validationError'), {
            title: t('errors.error'),
          });
        }
      } else if (error?.response?.data?.message) {
        showError(error.response.data.message, { title: t('errors.error') });
      } else {
        showError(t('errors.changePassword'), { title: t('errors.error') });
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
      <ActiveSessions user={user.data?.data.data as TUser} className="mt-10" />
    </>
  );
}

// Active Sessions - Real implementation
function ActiveSessions({
  className,
  user,
}: {
  className?: string;
  user: TUser;
}) {
  const t = useTranslations(
    'common.account.settings.passwordSettings.loggedDevices'
  );
  const showConfirmation = useConfirmationModal();
  const { closeModal } = useStackedModal();

  const {
    currentSession,
    otherSessions,
    isLoading,
    error,
    revoke,
    isRevoking,
    revokingSessionId,
    revokeAll,
    isRevokingAll,
    refetch,
  } = useActiveSessions();

  const handleRevoke = (sessionId: string) => {
    showConfirmation({
      title: t('revokeTitle'),
      description: t('revokeMessage'),
      onConfirm: async () => {
        await revoke(sessionId);
        closeModal();
      },
      confirmLabel: t('revoke'),
      confirmColor: 'danger',
    });
  };

  const handleRevokeAll = () => {
    showConfirmation({
      title: t('revokeAllTitle'),
      description: t('revokeAllMessage'),
      onConfirm: async () => {
        await revokeAll();
        closeModal();
      },
      confirmLabel: t('revokeAllButton'),
      confirmColor: 'danger',
    });
  };

  return (
    <div className={cn('mx-auto w-full max-w-screen-2xl', className)}>
      {/* Header */}
      <div className="border-b border-dashed border-gray-200 pb-4">
        <Title as="h2" className="mb-3 text-xl font-bold text-gray-900">
          {t('title')}
        </Title>
        {user?.email && (
          <Text className="text-sm text-gray-500">
            {t('notificationText', { email: user.email })}
          </Text>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="py-6">
          <SessionCardSkeletonList count={2} />
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="py-6">
          <div className="rounded-lg bg-red-50 p-4 text-center">
            <Text className="text-sm text-red-600">
              {error.message || t('revokeError')}
            </Text>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => refetch()}
            >
              {t('retry') || 'Erneut versuchen'}
            </Button>
          </div>
        </div>
      )}

      {/* Sessions List */}
      {!isLoading && !error && (
        <div className="py-6">
          {/* Current Session */}
          {currentSession && (
            <div className="mb-6">
              <Text className="mb-3 text-sm font-medium text-gray-700">
                {t('currentSession')}
              </Text>
              <SessionCard session={currentSession} />
            </div>
          )}

          {/* Other Sessions */}
          {otherSessions.length > 0 ? (
            <div>
              <Text className="mb-3 text-sm font-medium text-gray-700">
                {t('otherDevices')}
              </Text>
              <div className="space-y-3">
                {otherSessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    onRevoke={() => handleRevoke(session.id)}
                    isRevoking={isRevoking && revokingSessionId === session.id}
                  />
                ))}
              </div>

              {/* End All Sessions Button */}
              <div className="mt-6">
                <Button
                  variant="outline"
                  color="danger"
                  onClick={handleRevokeAll}
                  isLoading={isRevokingAll}
                  disabled={isRevokingAll}
                  className="w-full sm:w-auto"
                >
                  {t('revokeAllButton')}
                </Button>
              </div>
            </div>
          ) : (
            !currentSession && (
              <div className="rounded-lg bg-gray-50 p-6 text-center">
                <Text className="text-sm text-gray-500">
                  {t('noOtherSessions')}
                </Text>
                <Text className="mt-1 text-xs text-gray-400">
                  {t('noOtherSessionsDesc')}
                </Text>
              </div>
            )
          )}

          {/* Empty State for Other Sessions */}
          {currentSession && otherSessions.length === 0 && (
            <div className="rounded-lg bg-gray-50 p-6 text-center">
              <Text className="text-sm text-gray-500">
                {t('noOtherSessions')}
              </Text>
              <Text className="mt-1 text-xs text-gray-400">
                {t('noOtherSessionsDesc')}
              </Text>
            </div>
          )}

          {/* Security Tip */}
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <PiWarning className="h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <Text className="text-sm font-medium text-amber-800">
                  {t('suspiciousTip')}
                </Text>
                <Text className="mt-1 text-xs text-amber-700">
                  {t('suspiciousTipDesc')}
                </Text>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
