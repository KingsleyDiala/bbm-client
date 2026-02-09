'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { SubmitHandler, Controller } from 'react-hook-form';
import { Password } from '@/components/ui/password';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useMedia } from '@/hooks/use-media';
import { Form } from '@/components/ui/form';
import { authApiHelper } from '@/data/api/helper/auth';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useAuthTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import {
  PiCheckCircle,
  PiXCircle,
  PiAppleLogo,
  PiGooglePlayLogo,
  PiDeviceMobile,
} from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function SetPasswordForm() {
  const { t } = useAuthTranslation();
  const isMedium = useMedia('(max-width: 1200px)', false);
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [entityType, setEntityType] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const { showError } = useFeedbackModal();

  const setPasswordSchema = useMemo(
    () =>
      z
        .object({
          password: z
            .string()
            .min(8, t('pages.setPassword.passwordMinLength'))
            .max(128, t('pages.setPassword.validation.maxLength'))
            .regex(/[A-Z]/, t('pages.setPassword.validation.uppercase'))
            .regex(/[a-z]/, t('pages.setPassword.validation.lowercase'))
            .regex(/\d/, t('pages.setPassword.validation.number'))
            .regex(/[@$!%*?&]/, t('pages.setPassword.validation.specialChar')),
          confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t('passwordsDoNotMatch'),
          path: ['confirmPassword'],
        }),
    [t]
  );

  type SetPasswordSchema = z.infer<typeof setPasswordSchema>;

  const initialValues: SetPasswordSchema = {
    password: '',
    confirmPassword: '',
  };

  useEffect(() => {
    const setupToken = searchParams.get('token');
    if (!setupToken) {
      setTokenError(t('pages.setPassword.noValidToken'));
    } else {
      setToken(setupToken);
    }
  }, [searchParams, t]);

  const onSubmit: SubmitHandler<SetPasswordSchema> = async (data) => {
    if (!token) {
      showError(t('pages.setPassword.noValidToken'), {
        title: t('error' as any),
      });
      return;
    }

    setLoading(true);
    setFieldError([]);

    try {
      const response = await authApiHelper.setInitialPassword(
        token,
        data.password
      );

      if (response.status === 200) {
        setEntityType(response.data?.data?.entity_type || null);
        setIsSuccess(true);
        toast.success(
          response.data?.message || t('pages.setPassword.successTitle')
        );
      } else {
        throw new Error(t('pages.setPassword.errorOccurred'));
      }
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          status?: number;
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      console.error('Set password error:', error);

      let errorMessage = t('pages.setPassword.errorOccurred');

      if (axiosError.response?.status === 400) {
        errorMessage =
          axiosError.response?.data?.message ||
          t('pages.setPassword.invalidToken');
        setTokenError(errorMessage);
      } else if (axiosError.response?.status === 422) {
        const validationErrors = axiosError.response.data?.errors || {};
        const formErrors: Array<{
          type: string;
          name: string;
          message: string;
        }> = [];

        Object.keys(validationErrors).forEach((field) => {
          if (Array.isArray(validationErrors[field])) {
            formErrors.push({
              type: 'manual',
              name: field,
              message: validationErrors[field][0],
            });
          }
        });

        if (formErrors.length > 0) {
          setFieldError(formErrors);
          errorMessage = t('pages.signUp.errors.validationFailed');
        }
      } else if (axiosError.response?.status === 429) {
        errorMessage = t('tooManyAttemptsError');
      } else if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      }

      showError(errorMessage, {
        title: t('error' as any),
      });
    } finally {
      setLoading(false);
    }
  };

  if (tokenError) {
    return (
      <div className="text-center">
        <div className="mb-6 flex justify-center lg:mb-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
            <PiXCircle className="h-12 w-12 text-red-600" />
          </div>
        </div>
        <h2 className="mb-2 text-xl font-semibold text-red-600 lg:text-2xl">
          {t('pages.setPassword.errorTitle')}
        </h2>
        <p className="mb-4 text-gray-500">{tokenError}</p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mb-6 flex justify-center lg:mb-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <PiCheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <h2 className="mb-4 text-xl font-semibold text-green-600 lg:text-2xl">
          {t('pages.setPassword.successTitle')}
        </h2>
        <Text className="mb-6 text-gray-500">
          {t('pages.setPassword.successMessage')}
        </Text>

        {/* Mobile App Download Section - Only for students */}
        {entityType === 'STUDENT' && (
          <div className="rounded-lg bg-gray-50 p-6">
            <div className="mb-4 flex items-center justify-center gap-2 text-gray-700">
              <PiDeviceMobile className="h-6 w-6" />
              <Text className="font-semibold">
                {t('pages.setPassword.downloadApp')}
              </Text>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              {/* App Store Button */}
              <a
                href="#" // TODO: Replace with actual App Store URL
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-gray-0 transition-colors hover:bg-gray-800"
              >
                <PiAppleLogo className="h-6 w-6" />
                <div className="text-left">
                  <div className="text-xs opacity-80">Download on the</div>
                  <div className="font-semibold">
                    {t('pages.setPassword.appStore')}
                  </div>
                </div>
              </a>

              {/* Google Play Button */}
              <a
                href="#" // TODO: Replace with actual Google Play URL
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-gray-0 transition-colors hover:bg-gray-800"
              >
                <PiGooglePlayLogo className="h-6 w-6" />
                <div className="text-left">
                  <div className="text-xs opacity-80">Get it on</div>
                  <div className="font-semibold">
                    {t('pages.setPassword.googlePlay')}
                  </div>
                </div>
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <Form<SetPasswordSchema>
        validationSchema={setPasswordSchema}
        onSubmit={onSubmit}
        fieldErrors={fieldError}
        useFormProps={{
          defaultValues: initialValues,
          mode: 'all',
        }}
      >
        {({ formState: { errors }, control, getValues }) => (
          <div className="space-y-5 lg:space-y-6">
            <div className="space-y-3">
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Password
                    label={t('pages.setPassword.newPassword')}
                    placeholder={t('pages.setPassword.newPassword')}
                    size={isMedium ? 'lg' : 'xl'}
                    className="[&>label>span]:font-medium"
                    value={value}
                    onChange={onChange}
                    error={errors.password?.message}
                    autoComplete="new-password"
                  />
                )}
              />

              {/* Password Requirements Display */}
              <div className="rounded-md bg-gray-50 p-3 text-sm">
                <Text className="mb-2 font-medium text-gray-700">
                  {t('pages.setPassword.passwordRequirements.title')}
                </Text>
                <ul className="space-y-1 text-gray-600">
                  <li className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        getValues('password')?.length >= 8 &&
                          getValues('password')?.length <= 128
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      )}
                    />
                    {t('pages.setPassword.passwordRequirements.minLength')}
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        /[A-Z]/.test(getValues('password') || '')
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      )}
                    />
                    {t('pages.setPassword.passwordRequirements.uppercase')}
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        /[a-z]/.test(getValues('password') || '')
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      )}
                    />
                    {t('pages.setPassword.passwordRequirements.lowercase')}
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        /\d/.test(getValues('password') || '')
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      )}
                    />
                    {t('pages.setPassword.passwordRequirements.number')}
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        /[@$!%*?&]/.test(getValues('password') || '')
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      )}
                    />
                    {t('pages.setPassword.passwordRequirements.specialChar')}
                  </li>
                </ul>
              </div>
            </div>

            <Password
              label={t('pages.setPassword.confirmNewPassword')}
              placeholder={t('pages.setPassword.confirmNewPassword')}
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...control.register('confirmPassword')}
              error={errors.confirmPassword?.message}
              autoComplete="new-password"
            />

            {/* Mobile App Note - shown before submission, entity_type unknown yet */}

            <Button
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
              isLoading={loading}
              disabled={loading}
            >
              {loading
                ? t('pages.setPassword.setting')
                : t('pages.setPassword.setPasswordButton')}
            </Button>
          </div>
        )}
      </Form>
    </>
  );
}
