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
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';


const initialValues: LoginSchema = {
  email: 'dialakingsley2@gmail.com',
  password: 'Starboybuski1',
  rememberMe: true,
};

export default function SignInForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  // Get callbackUrl from page query
  const pathname = usePathname();
  // check if the pathname is the same as the callbackUrl
  const callbackUrl = pathname === routes.auth.signIn ? '/' : pathname;

  const onSubmit: SubmitHandler<LoginSchema> = async (data) => {
    setLoading(true);
    const login = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (!login?.ok) {
      // Set form error state
      // Simulate a server error and set field errors
      const serverErrors = [
            {
              type: "manual",
              name: "email",
              message: "Invalid username or password",
            },
            {
              type: "manual",
              name: "password",
              message: "Invalid username or password",
            },
          ]
      setFieldError(serverErrors);
      setLoading(false);
    } else if (login?.ok) {
      router.push(callbackUrl);
    }
  };

  return (
    <>
      <Form<LoginSchema>
        validationSchema={loginSchema}
        onSubmit={onSubmit}
        useFormProps={{
          mode: 'onChange',
          defaultValues: initialValues,
        }}
        fieldErrors={fieldError}
      >
        {({ register, formState: { errors } }) => (
          <div className="space-y-5 lg:space-y-6">
            <Input
              type="email"
              size={isMedium ? 'lg' : 'xl'}
              label="Email"
              placeholder="Enter your email"
              className="[&>label>span]:font-medium"
              {...register('email')}
              error={errors.email?.message}
            />
            <Password
              label="Password"
              placeholder="Enter your password"
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...register('password')}
              error={errors.password?.message}
            />
            <div className="flex items-center justify-between pb-1">
              <Checkbox
                {...register('rememberMe')}
                label="Remember Me"
                className="[&>label>span]:font-medium"
              />
              <Link
                href={routes.auth.forgotPassword}
                className="h-auto p-0 text-sm font-semibold text-gray-700 underline transition-colors hover:text-primary hover:no-underline"
              >
                Forgot Password?
              </Link>
            </div>

            <Button
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
              isLoading={loading}
            >
              Sign In
            </Button>
          </div>
        )}
      </Form>
    </>
  );
}
