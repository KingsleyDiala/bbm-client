'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgetPasswordForm from './reset-password-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';

export default function ResetPasswordPageContent() {
  const { t } = useAuthTranslation();

  return (
    <AuthWrapperFour title={<>{t('pages.resetPassword.subtitle')}</>}>
      <ForgetPasswordForm />
    </AuthWrapperFour>
  );
}
