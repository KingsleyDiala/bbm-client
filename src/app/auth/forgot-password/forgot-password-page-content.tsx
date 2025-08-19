'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgotPasswordForm from './forgot-password-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

export default function ForgotPasswordPageContent() {
  const { t } = useAuthTranslation();
  const { ready } = useTranslation();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Use fallback text during SSR or when translations aren't ready
  const title = (isClient && ready) 
    ? t('pages.forgotPassword.subtitle')
    : 'Geben Sie Ihre E-Mail ein, um Anweisungen zum Zurücksetzen des Passworts zu erhalten';

  return (
    <AuthWrapperFour title={<>{title}</>}>
      <ForgotPasswordForm />
    </AuthWrapperFour>
  );
}
