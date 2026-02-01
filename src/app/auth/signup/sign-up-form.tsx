'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SubmitHandler, Controller } from 'react-hook-form';
import { Password } from '@/components/ui/password';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Select from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Form } from '@/components/ui/form';
import { routes } from '@/config/routes';
import { authApiHelper } from '@/data/api/helper/auth';
import { EntityType } from '@/utils/api-core';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Checkbox } from '@heroui/react';
import {
  createSignUpSchema,
  SignUpSchema,
} from '@/utils/validators/signup.schema';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function SignUpForm() {
  const t = useTranslations('forms');
  const authT = useTranslations('auth');
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<any[]>([]);
  const router = useRouter();
  const { showError } = useFeedbackModal();

  // Create schema with translations
  const signUpSchema = createSignUpSchema(t);

  const entityTypeOptions = [
    { name: authT('pages.signUp.fields.entityTypes.user'), value: 'USER' },
    {
      name: authT('pages.signUp.fields.entityTypes.student'),
      value: 'STUDENT',
    },
    {
      name: authT('pages.signUp.fields.entityTypes.instructor'),
      value: 'INSTRUCTOR',
    },
  ];

  const signUpInitialValues: SignUpSchema = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    entityType: 'USER' as const,
    isAgreed: false,
  };

  const onSubmit: SubmitHandler<SignUpSchema> = async (data) => {
    setLoading(true);
    setFieldError([]);

    try {
      const registrationData = {
        email: data.email,
        password: data.password,
        entity_type: data.entityType as EntityType,
        first_name: data.firstName,
        last_name: data.lastName,
      };

      const response = await authApiHelper.register(registrationData);

      if (response.status === 201 && response.data.success) {
        toast.success(t('pages.signUp.messages.success'));
        // Redirect to login page
        router.push(routes.auth.signIn);
      } else {
        throw new Error(
          response.data.message || t('pages.signUp.errors.registrationFailed')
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

      let errorMessage = t('pages.signUp.errors.unexpectedError');

      // Handle specific error cases
      if (axiosError.response?.status === 409) {
        errorMessage = t('pages.signUp.errors.emailExists');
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
          errorMessage = t('pages.signUp.errors.validationFailed');
        }
      } else if (axiosError.response?.status === 429) {
        errorMessage = t('pages.signUp.errors.rateLimited');
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }

      showError(errorMessage, {
        title: t('pages.signUp.errors.title'),
      });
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
          defaultValues: signUpInitialValues,
        }}
      >
        {({ register, formState: { errors }, setValue, watch, control }) => (
          <div className="space-y-5 lg:space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                type="text"
                size="lg"
                label={authT('pages.signUp.fields.firstName.label')}
                placeholder={authT('pages.signUp.fields.firstName.placeholder')}
                className="[&>label>span]:"
                {...register('firstName')}
                error={errors.firstName?.message}
                autoComplete="given-name"
              />
              <Input
                type="text"
                size="lg"
                label={authT('pages.signUp.fields.lastName.label')}
                placeholder={authT('pages.signUp.fields.lastName.placeholder')}
                className="[&>label>span]:"
                {...register('lastName')}
                error={errors.lastName?.message}
                autoComplete="family-name"
              />
            </div>

            <Input
              type="email"
              size="lg"
              label={authT('pages.signUp.fields.email.label')}
              placeholder={authT('pages.signUp.fields.email.placeholder')}
              className="[&>label>span]:"
              {...register('email')}
              error={errors.email?.message}
              autoComplete="email"
            />

            <Select
              label={authT('pages.signUp.fields.entityType.label')}
              placeholder={authT('pages.signUp.fields.entityType.placeholder')}
              size="lg"
              className="[&>label>span]:"
              options={entityTypeOptions}
              value={watch('entityType')}
              onChange={(value: string) =>
                setValue('entityType', value as EntityType)
              }
              error={errors.entityType?.message}
            />

            <Password
              label={authT('pages.signUp.fields.password.label')}
              placeholder={authT('pages.signUp.fields.password.placeholder')}
              size="lg"
              className="[&>label>span]:"
              {...register('password')}
              error={errors.password?.message}
              autoComplete="new-password"
            />

            <Password
              label={authT('pages.signUp.fields.confirmPassword.label')}
              placeholder={authT(
                'pages.signUp.fields.confirmPassword.placeholder'
              )}
              size="lg"
              className="[&>label>span]:"
              {...register('confirmPassword')}
              error={errors.confirmPassword?.message}
              autoComplete="new-password"
            />

            <Controller
              name="isAgreed"
              control={control}
              render={({ field: { onChange, value } }) => (
                <Checkbox
                  isSelected={value}
                  onValueChange={onChange}
                  className="mb-2"
                  color="primary"
                  radius="sm"
                  size="lg"
                >
                  <Text className="text-sm leading-relaxed text-gray-500">
                    {authT('pages.signUp.terms.agreement')}{' '}
                    <Link
                      href="#"
                      className="text-gray-700 transition-colors hover:text-blue"
                    >
                      {authT('pages.signUp.terms.termsLink')}
                    </Link>{' '}
                    {authT('pages.signUp.terms.and')}{' '}
                    <Link
                      href="#"
                      className="text-gray-700 transition-colors hover:text-blue"
                    >
                      {authT('pages.signUp.terms.privacyLink')}
                    </Link>
                  </Text>
                </Checkbox>
              )}
            />
            {errors.isAgreed?.message && (
              <Text className="mt-1 text-sm text-red-500">
                {errors.isAgreed.message}
              </Text>
            )}

            <Button
              className="w-full"
              type="submit"
              size="lg"
              isLoading={loading}
              disabled={loading}
            >
              {loading
                ? authT('pages.signUp.buttons.creating')
                : authT('pages.signUp.buttons.signUp')}
            </Button>
          </div>
        )}
      </Form>

      <div className="mt-6 text-center text-[15px] leading-loose text-gray-500 lg:mt-8">
        {authT('pages.signUp.footer.haveAccount')}{' '}
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-blue"
        >
          {authT('pages.signUp.footer.signInLink')}
        </Link>
      </div>
    </>
  );
}
