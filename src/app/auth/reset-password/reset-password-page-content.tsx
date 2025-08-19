'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgetPasswordForm from './reset-password-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

export default function ResetPasswordPageContent() {
  const { t } = useAuthTranslation();
  const { ready } = useTranslation();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Use fallback text during SSR or when translations aren't ready
  const title = (isClient && ready) 
    ? t('pages.resetPassword.subtitle')
    : 'Geben Sie Ihr neues Passwort ein';

  return (
    <AuthWrapperFour title={<>{title}</>}>
      <ForgetPasswordForm />
    </AuthWrapperFour>
  );
}
