'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { SubmitHandler } from 'react-hook-form';
import { Password } from '@/components/ui/password';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Form } from '@/components/ui/form';
import { routes } from '@/config/routes';
import { authApiHelper } from '@/data/api/helper/auth';
import toast from 'react-hot-toast';
import { z } from 'zod';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Passwort muss mindestens 8 Zeichen lang sein'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwörter stimmen nicht überein',
    path: ['confirmPassword'],
  });

type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;

const initialValues: ResetPasswordSchema = {
  password: '',
  confirmPassword: '',
};

export default function ResetPasswordForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);

  useEffect(() => {
    const resetToken = searchParams.get('token');
    if (!resetToken) {
      setTokenError(
        'Kein gültiger Reset-Token gefunden. Bitte fordern Sie einen neuen Reset-Link an.'
      );
    } else {
      setToken(resetToken);
    }
  }, [searchParams]);

  const onSubmit: SubmitHandler<ResetPasswordSchema> = async (data) => {
    if (!token) {
      toast.error('Kein gültiger Reset-Token gefunden.');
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
        toast.success('Passwort erfolgreich zurückgesetzt!');
      } else {
        throw new Error('Fehler beim Zurücksetzen des Passworts');
      }
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string[]> };
        };
      };
      console.error('Password reset error:', error);

      let errorMessage =
        'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.';

      if (axiosError.response?.status === 400) {
        errorMessage =
          'Ungültiger oder abgelaufener Reset-Token. Bitte fordern Sie einen neuen Reset-Link an.';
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

  if (tokenError) {
    return (
      <div className="text-center">
        <div className="mb-6 lg:mb-8">
          <h2 className="mb-2 text-xl font-semibold text-red-600 lg:text-2xl">
            Ungültiger Reset-Link
          </h2>
          <p className="mb-4 text-gray-500">{tokenError}</p>
        </div>
        <div className="space-y-4">
          <Link
            href={routes.auth.forgotPassword}
            className="inline-block w-full rounded-md bg-blue px-4 py-2 text-white transition-colors hover:bg-blue-600"
          >
            Neuen Reset-Link anfordern
          </Link>
          <Link
            href={routes.auth.signIn}
            className="inline-block font-medium text-gray-700 transition-colors hover:text-blue"
          >
            ← Zurück zur Anmeldung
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
            Passwort erfolgreich zurückgesetzt!
          </h2>
          <p className="text-gray-500">
            Ihr Passwort wurde erfolgreich geändert. Sie können sich jetzt mit
            Ihrem neuen Passwort anmelden.
          </p>
        </div>
        <Link
          href={routes.auth.signIn}
          className="inline-block w-full rounded-md bg-blue px-4 py-2 text-white transition-colors hover:bg-blue-600"
        >
          Zur Anmeldung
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
        }}
      >
        {({ register, formState: { errors } }) => (
          <div className="space-y-5 lg:space-y-6">
            <div className="mb-6 lg:mb-8">
              <h2 className="mb-2 text-xl font-semibold text-gray-900 lg:text-2xl">
                Neues Passwort festlegen
              </h2>
              <p className="text-gray-500">
                Geben Sie Ihr neues Passwort ein. Stellen Sie sicher, dass es
                sicher und einprägsam ist.
              </p>
            </div>

            <Password
              label="Neues Passwort"
              placeholder="Neues Passwort eingeben"
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...register('password')}
              error={errors.password?.message}
              autoComplete="new-password"
            />

            <Password
              label="Passwort bestätigen"
              placeholder="Passwort wiederholen"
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
                ? 'Passwort wird zurückgesetzt...'
                : 'Passwort zurücksetzen'}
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
