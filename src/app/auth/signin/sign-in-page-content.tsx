'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignInForm from './sign-in-form';
import { useAuthTranslation } from '@/hooks/use-enhanced-translation';

export default function SignInPageContent() {
  const { t } = useAuthTranslation();

  return (
    <AuthWrapperFour
      title={<>{t('pages.signIn.subtitle')}</>}
      isSignIn
      isSocialLoginActive={false}
    >
      <SignInForm />
    </AuthWrapperFour>
  );
}
