'use client';

import Link from 'next/link';
import { SubmitHandler } from 'react-hook-form';
import { Password } from '@/components/ui/password';
import { Checkbox } from '@/components/ui/checkbox';
import { useMedia } from '@/hooks/use-media';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form } from '@/components/ui/form';
import { routes } from '@/config/routes';
import { loginSchema, LoginSchema } from '@/utils/validators/login.schema';
import { signIn } from 'next-auth/react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const initialValues: LoginSchema = {
  email: '',
  password: '',
  rememberMe: true,
};

export default function SignInForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [Url, setUrl] = useState('');

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const onSubmit: SubmitHandler<LoginSchema> = async (data) => {
    setLoading(true);
    try {
      const response = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
        callbackUrl: Url,
        userAgent: navigator.userAgent,
      });

      if (response?.ok) {
        // Redirect to the dashboard and trigger the loading of the session
        window.location.href = response.url as string;
      } else {
        // Set form error state
        // Simulate a server error and set field errors
        const serverErrors = [
          {
            type: 'manual',
            name: 'email',
            message: 'Ungültige E-Mail oder Passwort',
          },
          {
            type: 'manual',
            name: 'password',
            message: 'Ungültige E-Mail oder Passwort',
          },
        ];
        setFieldError(serverErrors);
      }
    } catch (error) {
      toast.error('Fehler beim Einloggen. Bitte versuchen Sie es erneut.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Form<LoginSchema>
        validationSchema={loginSchema}
        onSubmit={onSubmit}
        defaultValues={initialValues}
        fieldErrors={fieldError}
      >
        {({ register, formState: { errors } }) => (
          <div className="space-y-5 lg:space-y-6">
            <Input
              type="email"
              size={isMedium ? 'lg' : 'xl'}
              label="E-Mail"
              placeholder="Email eingeben"
              className="[&>label>span]:font-medium"
              {...register('email')}
              error={errors.email?.message}
              autoComplete="off"
              name="email"
            />
            <Password
              label="Passwort"
              placeholder="Passwort eingeben"
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...register('password')}
              error={errors.password?.message}
              name="password"
            />
            <div className="flex items-center justify-between pb-1">
              <Checkbox
                {...register('rememberMe')}
                label="Erinnere mich"
                className="[&>label>span]:font-medium"
              />
              <Link
                href={routes.auth.forgotPassword}
                className="h-auto p-0 text-sm font-semibold text-gray-700 underline transition-colors hover:text-primary hover:no-underline"
              >
                Passwort vergessen?
              </Link>
            </div>

            <Button
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
              isLoading={loading}
            >
              Einloggen
            </Button>
          </div>
        )}
      </Form>
    </>
  );
}
