'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import TwoFactorForm from './two-factor-form';

export default function TwoFactorPageContent() {
  return (
    <AuthWrapperFour pageType="otp" isSocialLoginActive={false}>
      <TwoFactorForm />
    </AuthWrapperFour>
  );
}
