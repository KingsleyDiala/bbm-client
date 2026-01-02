'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import SetPasswordForm from './set-password-form';

export default function SetPasswordPageContent() {
  return (
    <AuthWrapperFour pageType="setPassword">
      <SetPasswordForm />
    </AuthWrapperFour>
  );
}
