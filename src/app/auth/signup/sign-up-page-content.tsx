'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignUpForm from './sign-up-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';

export default function SignUpPageContent() {
  const { t } = useAuthTranslation();

  return (
    <AuthWrapperFour
      title={t('pages.signUp.subtitle')}
      isSocialLoginActive={true}
    >
      <SignUpForm />
    </AuthWrapperFour>
  );
}
