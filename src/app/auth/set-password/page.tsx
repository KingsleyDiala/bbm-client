import { Suspense } from 'react';
import SetPasswordPageContent from './set-password-page-content';
import { Loader } from '@/components/ui/loader';

// Loading component for Suspense
function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader size="xl" />
    </div>
  );
}

export default function SetPasswordPage() {
  // Note: This page does NOT check for authentication
  // Students should be able to set their initial password without being logged in
  // This is part of the student onboarding flow
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SetPasswordPageContent />
    </Suspense>
  );
}
