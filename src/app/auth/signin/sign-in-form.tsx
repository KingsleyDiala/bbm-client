'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PiArrowRightBold } from 'react-icons/pi';
import { Form } from '@/components/ui/form';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Password } from '@/components/ui/password';
import { signIn } from 'next-auth/react';
import { routes } from '@/config/routes';
import { loginSchema, LoginSchema } from '@/utils/validators/login.schema';
import { useSearchParams } from 'next/navigation';
import cn from '@/utils/class-names';

const initialValues: LoginSchema = {
  email: '',
  password: '',
};

export default function SignInForm() {
  const [isLoading, setLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams?.get('callbackUrl') || routes.home;

  return (
    <>
      <Form<LoginSchema>
        validationSchema={loginSchema}
        onSubmit={async () => {
          // Form submission is handled by the actualSubmit function
        }}
        useFormProps={{
          defaultValues: initialValues,
          mode: 'all',
        }}
      >
        {({ register, formState: { errors }, setError, handleSubmit }) => {
          const actualSubmit = async (data: LoginSchema) => {
            setLoading(true);
            try {
              const result = await signIn('credentials', {
                email: data.email,
                password: data.password,
                callbackUrl,
                redirect: false, // We handle the redirect manually to show loading state
              });

              // Check if signIn returned an error
              if (result?.error) {
                // Map error codes to user-friendly messages
                switch (result.error) {
                  case 'RATE_LIMITED':
                    setError('root', {
                      message:
                        'Zu viele Login-Versuche. Bitte versuchen Sie es später erneut.',
                    });
                    break;
                  case 'ACCOUNT_DEACTIVATED':
                    setError('root', {
                      message:
                        'Ihr Konto wurde deaktiviert. Bitte wenden Sie sich an den Administrator.',
                    });
                    break;
                  case 'INVALID_CREDENTIALS':
                    setError('password', {
                      message: 'Ungültige E-Mail-Adresse oder Passwort.',
                    });
                    setError('email', {
                      message: 'Ungültige E-Mail-Adresse oder Passwort.',
                    });
                    break;
                  case 'ACCOUNT_NOT_FOUND':
                    setError('email', {
                      message: 'Kein Konto mit dieser E-Mail-Adresse gefunden.',
                    });
                    break;
                  case 'AUTHENTICATION_FAILED':
                    setError('root', {
                      message:
                        'Anmeldung fehlgeschlagen. Bitte überprüfen Sie Ihre Eingaben.',
                    });
                    break;
                  case 'CredentialsSignin':
                    // Default NextAuth error - treat as invalid credentials
                    setError('password', {
                      message: 'Ungültige E-Mail-Adresse oder Passwort.',
                    });
                    setError('email', {
                      message: 'Ungültige E-Mail-Adresse oder Passwort.',
                    });
                    break;
                  default:
                    setError('root', {
                      message:
                        'Anmeldung fehlgeschlagen. Bitte versuchen Sie es erneut.',
                    });
                }
                setLoading(false);
                return;
              }

              // If successful, show redirect message and redirect
              if (result?.ok) {
                setIsRedirecting(true);

                // Use NextAuth's built-in redirect for reliable navigation
                // This approach is much more reliable than manual router navigation
                await signIn('credentials', {
                  email: data.email,
                  password: data.password,
                  callbackUrl,
                  redirect: true, // Let NextAuth handle the redirect
                });
              } else {
                setError('root', {
                  message:
                    'Anmeldung fehlgeschlagen. Bitte versuchen Sie es erneut.',
                });
                setLoading(false);
              }
            } catch {
              setError('root', {
                message: 'Ein unerwarteter Fehler ist aufgetreten.',
              });
              setLoading(false);
            }
          };

          return (
            <div className="space-y-5">
              {/* Display root error if exists */}
              {errors.root && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3">
                  <Text className="text-sm text-red-600">
                    {errors.root.message}
                  </Text>
                </div>
              )}

              {/* Display redirect message if redirecting */}
              {isRedirecting && (
                <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3">
                  <Text className="text-sm text-green-600">
                    Anmeldung erfolgreich! Sie werden weitergeleitet...
                  </Text>
                </div>
              )}

              <Input
                type="email"
                size="lg"
                label="E-Mail"
                placeholder="E-Mail-Adresse eingeben"
                className="[&>label>span]:font-medium"
                inputClassName="text-sm"
                {...register('email')}
                error={errors.email?.message}
                disabled={isLoading || isRedirecting}
              />
              <Password
                label="Passwort"
                placeholder="Passwort eingeben"
                size="lg"
                className="[&>label>span]:font-medium"
                inputClassName="text-sm"
                {...register('password')}
                error={errors.password?.message}
                disabled={isLoading || isRedirecting}
              />
              <div className="flex items-center justify-between pb-2">
                <Link
                  href={routes.auth.forgotPassword}
                  className={cn(
                    'h-auto p-0 text-sm font-semibold text-blue underline transition-colors hover:text-gray-900 hover:no-underline',
                    (isLoading || isRedirecting) &&
                      'pointer-events-none opacity-50'
                  )}
                >
                  Passwort vergessen?
                </Link>
              </div>
              <Button
                className="w-full"
                type="submit"
                size="lg"
                isLoading={isLoading || isRedirecting}
                disabled={isLoading || isRedirecting}
                onClick={handleSubmit(actualSubmit)}
              >
                {isRedirecting ? (
                  <span>Weiterleitung...</span>
                ) : (
                  <>
                    <span>Anmelden</span>
                    <PiArrowRightBold className="ms-2 mt-0.5 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          );
        }}
      </Form>
      <Text className="mt-6 text-center leading-loose text-gray-500 lg:mt-8 lg:text-start">
        Haben Sie noch kein Konto?{' '}
        <Link
          href={routes.auth.signUp}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          Registrieren
        </Link>
      </Text>
    </>
  );
}
