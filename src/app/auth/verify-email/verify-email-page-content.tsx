'use client';

import AuthWrapperFour from '@/app/shared/auth-layout/auth-wrapper';
import VerifyEmailContent from './verify-email-content';

export default function VerifyEmailPageContent() {
  return (
    <AuthWrapperFour pageType="verifyEmail">
      <VerifyEmailContent />
    </AuthWrapperFour>
  );
}
