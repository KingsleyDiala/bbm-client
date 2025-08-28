'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ForgotPasswordForm from './forgot-password-form';

export default function ForgotPasswordPageContent() {
  return (
    <AuthWrapperFour pageType="forgotPassword">
      <ForgotPasswordForm />
    </AuthWrapperFour>
  );
}
