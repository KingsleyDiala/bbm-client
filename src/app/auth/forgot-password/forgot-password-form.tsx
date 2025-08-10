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
import toast from 'react-hot-toast';
import {
  forgetPasswordSchema,
  ForgetPasswordSchema,
} from '@/utils/validators/forget-password.schema';

const initialValues: ForgetPasswordSchema = {
  email: '',
};

export default function ForgotPasswordForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldError, setFieldError] = useState<any[]>([]);

  const onSubmit: SubmitHandler<ForgetPasswordSchema> = async (data) => {
    setLoading(true);
    setFieldError([]);

    try {
      const response = await authApiHelper.requestPasswordReset(data.email);

      if (response.status === 200) {
        setIsSuccess(true);
        toast.success('Reset-Link wurde an Ihre E-Mail-Adresse gesendet!');
      } else {
        throw new Error('Fehler beim Senden des Reset-Links');
      }
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string[]> };
        };
      };
      console.error('Password reset request error:', error);

      let errorMessage =
        'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.';

      if (axiosError.response?.status === 404) {
        errorMessage = 'Kein Konto mit dieser E-Mail-Adresse gefunden.';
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
          errorMessage = 'Bitte überprüfen Sie Ihre Eingaben.';
        }
      } else if (axiosError.response?.status === 429) {
        errorMessage =
          'Zu viele Versuche. Bitte versuchen Sie es später erneut.';
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mb-6 lg:mb-8">
          <h2 className="mb-2 text-xl font-semibold text-green-600 lg:text-2xl">
            E-Mail gesendet!
          </h2>
          <p className="text-gray-500">
            Wir haben einen Reset-Link an Ihre E-Mail-Adresse gesendet. Bitte
            prüfen Sie Ihren Posteingang und folgen Sie den Anweisungen.
          </p>
        </div>
        <div className="space-y-4">
          <Link
            href={routes.auth.signIn}
            className="inline-block w-full rounded-md bg-blue px-4 py-2 text-white transition-colors hover:bg-blue-600"
          >
            Zur Anmeldung
          </Link>
          <button
            onClick={() => setIsSuccess(false)}
            className="inline-block font-medium text-gray-700 transition-colors hover:text-blue"
          >
            ← Erneut versuchen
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
              <h2 className="mb-2 text-xl font-semibold text-gray-900 lg:text-2xl">
                Passwort vergessen?
              </h2>
              <p className="text-gray-500">
                Geben Sie Ihre E-Mail-Adresse ein und wir senden Ihnen einen
                Link zum Zurücksetzen Ihres Passworts.
              </p>
            </div>

            <Input
              type="email"
              size={isMedium ? 'lg' : 'xl'}
              label="E-Mail"
              placeholder="E-Mail-Adresse eingeben"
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
              {loading ? 'Reset-Link wird gesendet...' : 'Reset-Link senden'}
            </Button>
          </div>
        )}
      </Form>

      <div className="mt-6 text-center text-[15px] leading-loose text-gray-500 lg:mt-8 lg:text-base">
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          ← Zurück zur Anmeldung
        </Link>
      </div>
    </>
  );
}
