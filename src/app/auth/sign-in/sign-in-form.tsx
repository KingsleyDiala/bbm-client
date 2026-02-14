'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PiArrowRightBold } from 'react-icons/pi';
import { Form } from '@/components/ui/form';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Password } from '@/components/ui/password';
import { useAuth } from '@/lib/auth-context';
import { routes } from '@/config/routes';
import {
  createLoginSchema,
  LoginSchema,
} from '@/utils/validators/login.schema';
import { useSearchParams, useRouter } from 'next/navigation';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';

const initialValues: LoginSchema = {
  email: '',
  password: '',
};

export default function SignInForm() {
  const t = useTranslations('forms');
  const authT = useTranslations('auth');
  const [isLoading, setLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams?.get('callbackUrl') || routes.home;
  const { login } = useAuth();

  // Create schema with translations
  const loginSchema = createLoginSchema((key: string, params?: any) =>
    t(key as any, params)
  );

  return (
    <>
      <Form<LoginSchema>
        validationSchema={loginSchema}
        onSubmit={async (data: LoginSchema) => {
          setLoading(true);
          setAuthError(null); // Clear previous errors
          try {
            const result = await login(data.email, data.password, callbackUrl);

            // Check if login was successful
            if (result.success) {
              setIsRedirecting(true);
              // The login function now handles the redirection internally
              // No need to call router.push here as it's handled in auth context
            } else {
              // Map error codes to user-friendly messages
              switch (result.error) {
                case 'TWO_FACTOR_REQUIRED':
                  // Store 2FA data in sessionStorage and redirect
                  sessionStorage.setItem(
                    '2fa_pending',
                    JSON.stringify(result.data)
                  );
                  router.push(routes.auth.twoFactor);
                  return;
                case 'TWO_FACTOR_SETUP_REQUIRED':
                  // Store 2FA setup data in sessionStorage and redirect
                  sessionStorage.setItem(
                    '2fa_setup_pending',
                    JSON.stringify(result.data)
                  );
                  router.push(routes.auth.twoFactorSetup);
                  return;
                case 'RATE_LIMITED':
                  setAuthError(authT('pages.signIn.errors.rateLimited'));
                  break;
                case 'ACCOUNT_DEACTIVATED':
                  setAuthError(authT('pages.signIn.errors.accountDeactivated'));
                  break;
                case 'INVALID_CREDENTIALS':
                  setAuthError(authT('pages.signIn.errors.invalidCredentials'));
                  break;
                case 'ACCOUNT_NOT_FOUND':
                  setAuthError(authT('pages.signIn.errors.accountNotFound'));
                  break;
                case 'AUTHENTICATION_FAILED':
                  setAuthError(
                    authT('pages.signIn.errors.authenticationFailed')
                  );
                  break;
                case 'ACCOUNT_LOCKED':
                  // Use the message from the API which includes the lockout duration
                  setAuthError(
                    result.message || authT('pages.signIn.errors.accountLocked')
                  );
                  break;
                default:
                  setAuthError(
                    result.error || authT('pages.signIn.errors.loginFailed')
                  );
              }
              setLoading(false);
              return;
            }
          } catch (error) {
            console.error('Sign-in exception:', error);
            setAuthError(authT('pages.signIn.errors.unexpectedError'));
            setLoading(false);
          }
        }}
        useFormProps={{
          defaultValues: initialValues,
          mode: 'all',
        }}
      >
        {({ register, formState: { errors } }) => {
          return (
            <div className="space-y-5">
              {/* Display auth error if exists */}
              {authError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3">
                  <Text className="text-sm text-red-600">{authError}</Text>
                </div>
              )}

              {/* Display root error if exists */}
              {errors.root && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3">
                  <Text className="text-sm text-red-600">
                    {errors.root.message}
                  </Text>
                </div>
              )}

              <Input
                type="email"
                size="lg"
                label={authT('pages.signIn.fields.email.label')}
                placeholder={authT('pages.signIn.fields.email.placeholder')}
                className="[&>label>span]:font-medium"
                inputClassName="text-sm"
                autoFocus={false}
                {...register('email')}
                readOnly={isLoading || isRedirecting}
                error={errors.email?.message}
              />
              <Password
                label={authT('pages.signIn.fields.password.label')}
                placeholder={authT('pages.signIn.fields.password.placeholder')}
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
                  {authT('pages.signIn.links.forgotPassword')}
                </Link>
              </div>
              <Button
                className="w-full"
                type="submit"
                size="lg"
                isLoading={isLoading || isRedirecting}
              >
                {isRedirecting ? (
                  <span>{authT('pages.signIn.buttons.redirecting')}</span>
                ) : (
                  <>
                    <span>{authT('pages.signIn.buttons.signIn')}</span>
                    <PiArrowRightBold className="ms-2 mt-0.5 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          );
        }}
      </Form>
      <Text className="mt-6 text-center leading-loose text-gray-500 lg:mt-8 lg:text-start">
        {authT('pages.signIn.footer.noAccount')}{' '}
        <Link
          href={routes.auth.signUp}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          {authT('pages.signIn.footer.signUpLink')}
        </Link>
      </Text>
    </>
  );
}
