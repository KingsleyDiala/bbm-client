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
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';

const initialValues: LoginSchema = {
  email: '',
  password: '',
};

export default function SignInForm() {
  const { t } = useAuthTranslation();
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
                      message: t('pages.signIn.errors.rateLimited'),
                    });
                    break;
                  case 'ACCOUNT_DEACTIVATED':
                    setError('root', {
                      message: t('pages.signIn.errors.accountDeactivated'),
                    });
                    break;
                  case 'INVALID_CREDENTIALS':
                    setError('password', {
                      message: t('pages.signIn.errors.invalidCredentials'),
                    });
                    setError('email', {
                      message: t('pages.signIn.errors.invalidCredentials'),
                    });
                    break;
                  case 'ACCOUNT_NOT_FOUND':
                    setError('email', {
                      message: t('pages.signIn.errors.accountNotFound'),
                    });
                    break;
                  case 'AUTHENTICATION_FAILED':
                    setError('root', {
                      message: t('pages.signIn.errors.authenticationFailed'),
                    });
                    break;
                  case 'CredentialsSignin':
                    // Default NextAuth error - treat as invalid credentials
                    setError('password', {
                      message: t('pages.signIn.errors.invalidCredentials'),
                    });
                    setError('email', {
                      message: t('pages.signIn.errors.invalidCredentials'),
                    });
                    break;
                  default:
                    setError('root', {
                      message: t('pages.signIn.errors.loginFailed'),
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
                  message: t('pages.signIn.errors.loginFailed'),
                });
                setLoading(false);
              }
            } catch {
              setError('root', {
                message: t('pages.signIn.errors.unexpectedError'),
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
                <div className="rounded-md border border-green-600 bg-green-200 px-4 py-3 dark:bg-green-50">
                  <Text className="text-sm text-green-600">
                    {t('pages.signIn.messages.redirecting')}
                  </Text>
                </div>
              )}

              <Input
                type="email"
                size="lg"
                label={t('pages.signIn.fields.email.label')}
                placeholder={t('pages.signIn.fields.email.placeholder')}
                className="[&>label>span]:font-medium"
                inputClassName="text-sm"
                {...register('email')}
                readOnly={isLoading || isRedirecting}
                error={errors.email?.message}
              />
              <Password
                label={t('pages.signIn.fields.password.label')}
                placeholder={t('pages.signIn.fields.password.placeholder')}
                size="lg"
                className="[&>label>span]:font-medium"
                inputClassName="text-sm"
                {...register('password')}
                readOnly={isLoading || isRedirecting}
                error={errors.password?.message}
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
                  {t('pages.signIn.links.forgotPassword')}
                </Link>
              </div>
              <Button
                className="w-full"
                type="submit"
                size="lg"
                isLoading={isLoading || isRedirecting}
                onClick={handleSubmit(actualSubmit)}
              >
                {isRedirecting ? (
                  <span>{t('pages.signIn.buttons.redirecting')}</span>
                ) : (
                  <>
                    <span>{t('pages.signIn.buttons.signIn')}</span>
                    <PiArrowRightBold className="ms-2 mt-0.5 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          );
        }}
      </Form>
      <Text className="mt-6 text-center leading-loose text-gray-500 lg:mt-8 lg:text-start">
        {t('pages.signIn.footer.noAccount')}{' '}
        <Link
          href={routes.auth.signUp}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          {t('pages.signIn.footer.signUpLink')}
        </Link>
      </Text>
    </>
  );
}
