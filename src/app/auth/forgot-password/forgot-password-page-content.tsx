'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgotPasswordForm from './forgot-password-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';

export default function ForgotPasswordPageContent() {
  const { t } = useAuthTranslation();

  return (
    <AuthWrapperFour title={<>{t('pages.forgotPassword.subtitle')}</>}>
      <ForgotPasswordForm />
    </AuthWrapperFour>
  );
}
