'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMedia } from '@/hooks/use-media';
import { Form } from '@/components/ui/form';
import { Text } from '@/components/ui/text';
import { routes } from '@/config/routes';
import {
  forgetPasswordSchema,
  ForgetPasswordSchema,
} from '@/utils/validators/forget-password.schema';
const ModalView = dynamic(() => import('@/components/success-modal'), {
  ssr: false,
});
import { useModal } from '@/app/shared/modal-views/use-modal';

const initialValues = {
  email: '',
};
import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export default function ForgetPasswordForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [reset, setReset] = useState({});
  const [loading, setLoading] = useState(false);
  const { openModal, closeModal } = useModal();

  const onSubmit: SubmitHandler<ForgetPasswordSchema> = async (data) => {
    setLoading(true);
    try {
      await api.create('/auth/forgot-password', data);
      setReset(initialValues);
      setLoading(false);
      openModal({
        view: (
          <ModalView
            message={`Reset Password link sent to ${data.email}`}
            buttonActon={closeModal}
          />
        ),
      });
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      setLoading(false);
    }
  };

  return (
    <>
      <Form<ForgetPasswordSchema>
        validationSchema={forgetPasswordSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        useFormProps={{
          defaultValues: initialValues,
        }}
      >
        {({ register, formState: { errors } }) => (
          <div className="space-y-6">
            <Input
              type="email"
              size={isMedium ? 'lg' : 'xl'}
              label="E-Mail"
              placeholder="Deine E-Mail eingeben"
              className="[&>label>span]:font-medium"
              {...register('email')}
              error={errors.email?.message}
            />
            <Button
              isLoading={loading}
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
            >
              Passwort vergessen
            </Button>
          </div>
        )}
      </Form>
      <Text className="mt-6 text-center text-[15px] leading-loose text-gray-500 md:mt-7 lg:mt-9 lg:text-base">
        Du willst nicht zurücksetzen?{' '}
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-primary"
        >
          Einlogen
        </Link>
      </Text>
    </>
  );
}
