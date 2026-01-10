import { Suspense } from 'react';
import VerifyEmailPageContent from './verify-email-page-content';
import { Loader } from '@/components/ui/loader';

// Loading component for Suspense
function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader size="xl" />
    </div>
  );
}

export default function VerifyEmailPage() {
  // Note: This page does NOT check for authentication
  // Students should be able to verify email without being logged in
  return (
    <Suspense fallback={<LoadingFallback />}>
      <VerifyEmailPageContent />
    </Suspense>
  );
}
