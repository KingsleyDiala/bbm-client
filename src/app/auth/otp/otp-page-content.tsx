'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import { Text } from '@/components/ui/text';
import OtpForm from './otp-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

export default function OtpPageContent() {
  const { t } = useAuthTranslation();
  const { ready } = useTranslation();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Use fallback text during SSR or when translations aren't ready
  const title = (isClient && ready) 
    ? t('pages.otp.title')
    : 'Bestätigungscode eingeben';
    
  const subtitle = (isClient && ready) 
    ? t('pages.otp.subtitle')
    : 'Wir haben einen Bestätigungscode an Ihre E-Mail gesendet';

  return (
    <AuthWrapperFour title={title} className="md:px-14 lg:px-20">
      <Text className="pb-7 text-center text-[15px] leading-[1.85] text-gray-700 md:text-base md:!leading-loose lg:-mt-5">
        {subtitle}
      </Text>
      <OtpForm />
    </AuthWrapperFour>
  );
}
