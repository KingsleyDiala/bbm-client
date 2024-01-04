'use client';

import Link from 'next/link';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Form } from '@/components/ui/form';
import { Text } from '@/components/ui/text';
import { routes } from '@/config/routes';
import { Password } from '@/components/ui/password';
import { resetPasswordSchema, ResetPasswordSchema } from '@/utils/validators/reset-password.schema';
import { useSearchParams } from 'next/navigation';
import { setAuthorization } from '@/utils/api-core';
import { useRouter } from 'next/navigation';
import { useModal } from '@/app/shared/modal-views/use-modal';
import dynamic from 'next/dynamic';
const ModalView = dynamic(() => import('@/components/success-modal'), { ssr: false });

const initialValues = {
  password: '',
  confirmPassword: '',
};
import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export default function ForgetPasswordForm() {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const [reset, setReset] = useState({});
  const [loading, setLoading] = useState(false);
  const params = useSearchParams();
  const token = params.get('token');
  const router = useRouter();
  const { openModal, closeModal } = useModal();

  const onSubmit: SubmitHandler<ResetPasswordSchema> = async (data) => {
    setLoading(true);
    // Set Header before making request to server
    setAuthorization(token);
    try {
      await api.create('/auth/reset-password', { new_password: data.password });
      toast.success(<Text>Password reset successfully</Text>);
      setReset(initialValues);
      setLoading(false);
      // router.push(routes.auth.signIn);
      openModal({ view: <ModalView message={`Password reset successfully`} buttonActon={() => router.push(routes.auth.signIn)} /> });
    } catch (error: any) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
      setLoading(false);
    }
  };

  return (
    <>
      <Form<ResetPasswordSchema>
        validationSchema={resetPasswordSchema}
        resetValues={reset}
        onSubmit={onSubmit}
        useFormProps={{
          defaultValues: initialValues,
        }}
      >
        {({ register, formState: { errors } }) => (
          <div className="space-y-6">
            <Password
              label="Password"
              placeholder="Enter new password"
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...register('password')}
              error={errors.password?.message}
            />
            <Password
              label="Repeat Password"
              placeholder="Retype Password"
              size={isMedium ? 'lg' : 'xl'}
              className="[&>label>span]:font-medium"
              {...register(`confirmPassword`)}
              error={errors.confirmPassword?.message}
            />
            <Button
              isLoading={loading}
              className="w-full"
              type="submit"
              size={isMedium ? 'lg' : 'xl'}
            >
              Reset Password
            </Button>
          </div>
        )}
      </Form>
      <Text className="mt-6 text-center text-[15px] leading-loose text-gray-500 md:mt-7 lg:mt-9 lg:text-base">
        Don’t want to reset?{' '}
        <Link
          href={routes.auth.signIn}
          className="font-semibold text-gray-700 transition-colors hover:text-primary"
        >
          Sign In
        </Link>
      </Text>
    </>
  );
}
