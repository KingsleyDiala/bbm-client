'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMedia } from '@/hooks/use-media';
import { Form } from '@/components/ui/form';
import { routes } from '@/config/routes';
import { authApiHelper } from '@/data/api/helper/auth';
import {
  createForgetPasswordSchema,
  ForgetPasswordSchema,
} from '@/utils/validators/forget-password.schema';
import { Text } from 'rizzui';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const initialValues: ForgetPasswordSchema = {
  email: '',
};

export default function ForgotPasswordForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const t = useTranslations('forms');
  const authT = useTranslations('auth');
  const { showError } = useFeedbackModal();

  // Create schema with translations
  const forgetPasswordSchema = createForgetPasswordSchema(t);

  const onSubmit: SubmitHandler<ForgetPasswordSchema> = async (data) => {
    setLoading(true);
    setFieldError([]);

    try {
      const response = await authApiHelper.requestPasswordReset(data.email);

      if (response.status === 200) {
        setIsSuccess(true);
      } else {
        throw new Error(authT('errorSendingResetLink'));
      }
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string[]> };
        };
      };
      console.error('Password reset request error:', error);

      let errorMessage = authT('genericError');

      if (axiosError.response?.status === 404) {
        errorMessage = authT('noAccountFoundError');
        const serverErrors = [
          {
            type: 'manual',
            name: 'email',
            message: errorMessage,
          },
        ];
        setFieldError(serverErrors);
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
              name: field,
              message: validationErrors[field][0],
            });
          }
        });

        if (formErrors.length > 0) {
          setFieldError(formErrors);
          errorMessage = authT('checkYourInputsError');
        }
      } else if (axiosError.response?.status === 429) {
        errorMessage = authT('tooManyAttemptsError');
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }

      showError(errorMessage, {
        title: authT('error'),
      });
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mb-6 rounded-md border border-success-200 bg-success-50 px-4 py-3">
          <Text className="text-sm text-success">
            {authT('resetLinkSentSuccess')}
          </Text>
        </div>

        <div className="mb-6 lg:mb-8">
          <p className="text-gray-500">{authT('resetLinkSentDescription')}</p>
        </div>
        <div className="space-y-4">
          <Link
            href={routes.auth.signIn}
            className="inline-block w-full rounded-md bg-blue px-4 py-2 text-white transition-colors hover:bg-blue-600"
          >
            {authT('backToSignIn')}
          </Link>
          <button
            onClick={() => setIsSuccess(false)}
            className="inline-block font-medium text-gray-700 transition-colors hover:text-blue"
          >
            ← {authT('tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Form<ForgetPasswordSchema>
        validationSchema={forgetPasswordSchema}
        onSubmit={onSubmit}
        fieldErrors={fieldError}
        useFormProps={{
          defaultValues: initialValues,
        }}
      >
        {({ register, formState: { errors } }) => (
          <div className="space-y-5 lg:space-y-6">
            <div className="mb-6 lg:mb-8">
              <p className="text-center text-gray-500">
                {authT('forgotPasswordForm.forgotPasswordDescription')}
              </p>
            </div>

            <Input
              type="email"
              size={isMedium ? 'lg' : 'xl'}
              label={authT('email')}
              placeholder={authT('forgotPasswordForm.enterEmailPlaceholder')}
              className="[&>label>span]:font-medium"
              {...register('email')}
              error={errors.email?.message}
              autoComplete="email"
            />

            <Button
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
              isLoading={loading}
              disabled={loading}
            >
              {loading
                ? authT('forgotPasswordForm.sendingResetLink')
                : authT('forgotPasswordForm.sendResetLink')}
            </Button>
          </div>
        )}
      </Form>

      <div className="mt-6 text-center text-[15px] leading-loose text-gray-500 lg:mt-8 lg:text-base">
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          ← {authT('forgotPasswordForm.backToSignIn')}
        </Link>
      </div>
    </>
  );
}
