'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SignUpForm from './sign-up-form';

export default function SignUpPageContent() {
  return (
    <AuthWrapperFour
      pageType="signUp"
      isSocialLoginActive={true}
    >
      <SignUpForm />
    </AuthWrapperFour>
  );
}
