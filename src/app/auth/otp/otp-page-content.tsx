'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import { Text } from '@/components/ui/text';
import OtpForm from './otp-form';
import { useAuthTranslation } from '@/hooks/use-translation';

function OtpContent() {
  const { t } = useAuthTranslation();

  return (
    <>
      <Text className="pb-7 text-center text-[15px] leading-[1.85] text-gray-700 md:text-base md:!leading-loose lg:-mt-5">
        {t('pages.otp.subtitle')}
      </Text>
      <OtpForm />
    </>
  );
}

export default function OtpPageContent() {
  return (
    <AuthWrapperFour pageType="otp" className="md:px-14 lg:px-20">
      <OtpContent />
    </AuthWrapperFour>
  );
}
