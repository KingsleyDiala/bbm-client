'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { SubmitHandler, Controller } from 'react-hook-form';
import { Password } from '@/components/ui/password';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useMedia } from '@/hooks/use-media';
import { Form } from '@/components/ui/form';
import { routes } from '@/config/routes';
import { authApiHelper } from '@/data/api/helper/auth';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useAuthTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function ResetPasswordForm() {
  const { t } = useAuthTranslation();
  const isMedium = useMedia('(max-width: 1200px)', false);
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const { showError } = useFeedbackModal();

  const resetPasswordSchema = z
    .object({
      password: z
        .string()
        .min(8, t('pages.resetPassword.passwordMinLength'))
        .max(128, t('pages.resetPassword.validation.maxLength'))
        .regex(/[A-Z]/, t('pages.resetPassword.validation.uppercase'))
        .regex(/[a-z]/, t('pages.resetPassword.validation.lowercase'))
        .regex(/\d/, t('pages.resetPassword.validation.number'))
        .regex(/[@$!%*?&]/, t('pages.resetPassword.validation.specialChar')),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('passwordsDoNotMatch'),
      path: ['confirmPassword'],
    });

  type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;

  const initialValues: ResetPasswordSchema = {
    password: '',
    confirmPassword: '',
  };

  useEffect(() => {
    const resetToken = searchParams.get('token');
    if (!resetToken) {
      setTokenError(t('pages.resetPassword.noValidToken'));
    } else {
      setToken(resetToken);
    }
  }, [searchParams]);

  const onSubmit: SubmitHandler<ResetPasswordSchema> = async (data) => {
    if (!token) {
      showError(t('pages.resetPassword.noValidToken'), {
        title: t('error' as any),
      });
      return;
    }

    setLoading(true);
    setFieldError([]);

    try {
      const response = await authApiHelper.confirmPasswordReset(
        token,
        data.password
      );

      if (response.status === 200) {
        setIsSuccess(true);
        toast.success(t('pages.resetPassword.passwordResetSuccess'));
      } else {
        throw new Error(t('pages.resetPassword.passwordResetError'));
      }
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string[]> };
        };
      };
      console.error('Password reset error:', error);

      let errorMessage = t('pages.resetPassword.errorOccurred');

      if (axiosError.response?.status === 400) {
        errorMessage = t('pages.resetPassword.invalidOrExpiredToken');
        setTokenError(errorMessage);
      } else if (axiosError.response?.status === 422) {
        // Validation errors from backend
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
              name: field === 'new_password' ? 'password' : field,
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
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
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
        <div className="mb-6 lg:mb-8">
          <h2 className="mb-2 text-xl font-semibold text-red-600 lg:text-2xl">
            {t('pages.resetPassword.invalidResetLinkTitle')}
          </h2>
          <p className="mb-4 text-gray-500">{tokenError}</p>
        </div>
        <div className="space-y-4">
          <Link
            href={routes.auth.forgotPassword}
            className="inline-block w-full rounded-md bg-blue px-4 py-2 text-white transition-colors hover:bg-blue-600"
          >
            {t('pages.resetPassword.requestNewResetLink')}
          </Link>
          <Link
            href={routes.auth.signIn}
            className="inline-block font-medium text-gray-700 transition-colors hover:text-blue"
          >
            ← {t('pages.resetPassword.backToSignIn')}
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mb-6 lg:mb-8">
          <h2 className="mb-2 text-xl font-semibold text-green-600 lg:text-2xl">
            {t('pages.resetPassword.successTitle')}
          </h2>
          <p className="text-gray-500">
            {t('pages.resetPassword.successMessage')}
          </p>
        </div>
        <Link
          href={routes.auth.signIn}
          className="inline-block w-full rounded-md bg-blue px-4 py-2 text-white transition-colors hover:bg-blue-600"
        >
          {t('pages.resetPassword.backToSignIn')}
        </Link>
      </div>
    );
  }

  return (
    <>
      <Form<ResetPasswordSchema>
        validationSchema={resetPasswordSchema}
        onSubmit={onSubmit}
        fieldErrors={fieldError}
        useFormProps={{
          defaultValues: initialValues,
          mode: 'all',
        }}
      >
        {({ register, formState: { errors }, control, getValues }) => (
          <div className="space-y-5 lg:space-y-6">
            <div className="space-y-3">
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Password
                    label={t('pages.resetPassword.newPassword')}
                    placeholder={t('pages.resetPassword.newPassword')}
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
                  {t('pages.resetPassword.passwordRequirements.title')}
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
                    {t('pages.resetPassword.passwordRequirements.minLength')}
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
                    {t('pages.resetPassword.passwordRequirements.uppercase')}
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
                    {t('pages.resetPassword.passwordRequirements.lowercase')}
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
                    {t('pages.resetPassword.passwordRequirements.number')}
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
                    {t('pages.resetPassword.passwordRequirements.specialChar')}
                  </li>
                </ul>
              </div>
            </div>

            <Password
              label={t('pages.resetPassword.confirmNewPassword')}
              placeholder={t('pages.resetPassword.confirmNewPassword')}
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
              autoComplete="new-password"
            />

            <Button
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
              isLoading={loading}
              disabled={loading}
            >
              {loading
                ? t('pages.resetPassword.resetting')
                : t('pages.resetPassword.resetButton')}
            </Button>
          </div>
        )}
      </Form>

      <div className="mt-6 text-center text-[15px] leading-loose text-gray-500 lg:mt-8 lg:text-base">
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          ← {t('pages.resetPassword.backToSignIn')}
        </Link>
      </div>
    </>
  );
}
