'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { Password } from '@/components/ui/password';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Select from '@/components/ui/select';
import { useMedia } from '@/hooks/use-media';
import { Text } from '@/components/ui/text';
import { Form } from '@/components/ui/form';
import { routes } from '@/config/routes';
import { authApiHelper } from '@/data/api/helper/auth';
import { EntityType } from '@/utils/api-core';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

// Updated schema for account registration
const signUpSchema = z
  .object({
    first_name: z.string().min(1, 'Vorname ist erforderlich'),
    last_name: z.string().min(1, 'Nachname ist erforderlich'),
    email: z.string().email('Ungültige E-Mail-Adresse'),
    password: z.string().min(8, 'Passwort muss mindestens 8 Zeichen lang sein'),
    confirmPassword: z.string(),
    entity_type: z.enum(['USER', 'STUDENT', 'INSTRUCTOR'] as const),
    isAgreed: z
      .boolean()
      .refine((val) => val === true, 'Sie müssen den Bedingungen zustimmen'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwörter stimmen nicht überein',
    path: ['confirmPassword'],
  });

type SignUpSchema = z.infer<typeof signUpSchema>;

const initialValues: SignUpSchema = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirmPassword: '',
  entity_type: 'USER',
  isAgreed: false,
};

const entityTypeOptions = [
  { name: 'USER', value: 'USER', label: 'Benutzer' },
  { name: 'STUDENT', value: 'STUDENT', label: 'Schüler' },
  { name: 'INSTRUCTOR', value: 'INSTRUCTOR', label: 'Fahrlehrer' },
];

export default function SignUpForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const router = useRouter();

  const onSubmit: SubmitHandler<SignUpSchema> = async (data) => {
    setLoading(true);
    setFieldError([]);

    try {
      const registrationData = {
        email: data.email,
        password: data.password,
        entity_type: data.entity_type as EntityType,
        first_name: data.first_name,
        last_name: data.last_name,
      };

      const response = await authApiHelper.register(registrationData);

      if (response.status === 201 && response.data.success) {
        toast.success(
          'Registrierung erfolgreich! Sie können sich jetzt anmelden.'
        );
        // Redirect to login page
        router.push(routes.auth.signIn);
      } else {
        throw new Error(
          response.data.message || 'Registrierung fehlgeschlagen'
        );
      }
    } catch (error: unknown) {
      const axiosError = error as {
        response?: {
          status?: number;
          data?: { errors?: Record<string, string[]> };
        };
      };
      console.error('Registration error:', error);

      let errorMessage =
        'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.';

      // Handle specific error cases
      if (axiosError.response?.status === 409) {
        errorMessage = 'Ein Konto mit dieser E-Mail-Adresse existiert bereits.';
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
          'Zu viele Registrierungsversuche. Bitte versuchen Sie es später erneut.';
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Form<SignUpSchema>
        validationSchema={signUpSchema}
        onSubmit={onSubmit}
        fieldErrors={fieldError}
        useFormProps={{
          defaultValues: initialValues,
        }}
      >
        {({ register, formState: { errors }, setValue, watch }) => (
          <div className="space-y-5 lg:space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                type="text"
                size={isMedium ? 'lg' : 'xl'}
                label="Vorname"
                placeholder="Vorname eingeben"
                className="[&>label>span]:font-medium"
                {...register('first_name')}
                error={errors.first_name?.message}
                autoComplete="given-name"
              />
              <Input
                type="text"
                size={isMedium ? 'lg' : 'xl'}
                label="Nachname"
                placeholder="Nachname eingeben"
                className="[&>label>span]:font-medium"
                {...register('last_name')}
                error={errors.last_name?.message}
                autoComplete="family-name"
              />
            </div>

            <Input
              type="email"
              size={isMedium ? 'lg' : 'xl'}
              label="E-Mail"
              placeholder="E-Mail eingeben"
              className="[&>label>span]:font-medium"
              {...register('email')}
              error={errors.email?.message}
              autoComplete="email"
            />

            <Select
              label="Kontotyp"
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              options={entityTypeOptions}
              value={watch('entity_type')}
              onChange={(value: string) =>
                setValue('entity_type', value as EntityType)
              }
              error={errors.entity_type?.message}
            />

            <Password
              label="Passwort"
              placeholder="Passwort eingeben"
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

            <Checkbox
              {...register('isAgreed')}
              label={
                <Text className="text-sm leading-relaxed text-gray-500 lg:text-base">
                  Ich stimme den{' '}
                  <Link
                    href="#"
                    className="font-medium text-gray-700 transition-colors hover:text-blue"
                  >
                    Nutzungsbedingungen
                  </Link>{' '}
                  und der{' '}
                  <Link
                    href="#"
                    className="font-medium text-gray-700 transition-colors hover:text-blue"
                  >
                    Datenschutzerklärung
                  </Link>{' '}
                  zu
                </Text>
              }
              error={errors.isAgreed?.message}
              className="[&>label>span]:font-medium"
            />

            <Button
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
              isLoading={loading}
              disabled={loading}
            >
              {loading ? 'Registrierung läuft...' : 'Konto erstellen'}
            </Button>
          </div>
        )}
      </Form>

      <div className="mt-6 text-center text-[15px] leading-loose text-gray-500 lg:mt-8 lg:text-base">
        Haben Sie bereits ein Konto?{' '}
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          Anmelden
        </Link>
      </div>
    </>
  );
}
