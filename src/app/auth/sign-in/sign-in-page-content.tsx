'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignInForm from './sign-in-form';

interface SignInPageContentProps {
  serverLocale: string;
}

export default function SignInPageContent({
  serverLocale,
}: SignInPageContentProps) {
  return (
    <AuthWrapperFour
      pageType="signIn"
      isSignIn
      isSocialLoginActive={false}
      serverLocale={serverLocale}
    >
      <SignInForm />
    </AuthWrapperFour>
  );
}
