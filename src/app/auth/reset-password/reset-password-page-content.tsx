'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import ResetPasswordForm from './reset-password-form';

export default function ResetPasswordPageContent() {
  return (
    <AuthWrapperFour pageType="resetPassword">
      <ResetPasswordForm />
    </AuthWrapperFour>
  );
}
