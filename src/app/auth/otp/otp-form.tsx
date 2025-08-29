'use client';

import { PinCode } from '@/components/ui/pin-code';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { SubmitHandler } from 'react-hook-form';
import { useAuthTranslation } from '@/hooks/use-translation';

type FormValues = {
  otp: string;
};

export default function OtpForm() {
  const { t } = useAuthTranslation();
  const onSubmit: SubmitHandler<FormValues> = () => {};
  return (
    <Form<FormValues> onSubmit={onSubmit}>
      {({ setValue }) => (
        <div className="space-y-5 lg:space-y-8">
          <PinCode
            variant="outline"
            setValue={(value) => setValue('otp', String(value))}
            className="pb-2"
            size="lg"
          />

          <Button
            className="w-full text-base font-medium"
            type="submit"
            size="xl"
            rounded="lg"
          >
            {t('pages.otp.buttons.verify')}
          </Button>
          <Button
            className="w-full text-base font-medium"
            type="submit"
            size="xl"
            variant="outline"
            rounded="lg"
          >
            {t('pages.otp.buttons.resend')}
          </Button>
        </div>
      )}
    </Form>
  );
}
