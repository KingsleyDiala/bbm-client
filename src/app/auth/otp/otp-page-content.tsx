'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import { Text } from '@/components/ui/text';
import OtpForm from './otp-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';

export default function OtpPageContent() {
  const { t } = useAuthTranslation();

  return (
    <AuthWrapperFour title={t('pages.otp.title')} className="md:px-14 lg:px-20">
      <Text className="pb-7 text-center text-[15px] leading-[1.85] text-gray-700 md:text-base md:!leading-loose lg:-mt-5">
        {t('pages.otp.subtitle')}
      </Text>
      <OtpForm />
    </AuthWrapperFour>
  );
}
