'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import TwoFactorSetupForm from './two-factor-setup-form';

export default function TwoFactorSetupPageContent() {
  return (
    <AuthWrapperFour pageType="otp" isSocialLoginActive={false}>
      <TwoFactorSetupForm />
    </AuthWrapperFour>
  );
}
