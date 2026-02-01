'use client';

import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useAlert } from '@/hooks/use-alert';
import { Spinner } from '@heroui/react';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const SignOut = () => {
  const [isLoading, setIsLoading] = useState(false);
  const showAlert = useAlert();
  const { t } = useCommonTranslation();
  const { logout } = useAuth();
  const router = useRouter();
  const { showError } = useFeedbackModal();

  const handleSignOut = async () => {
    setIsLoading(true);

    // Show notification to user
    showAlert({
      title: t('signingOutTitle'),
      description: (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Spinner size="lg" color="primary" />
          </div>
          <p className="mt-3 text-sm text-gray-600">
            <span>{t('signingOut')}</span> {t('pleaseWait')}
          </p>
        </div>
      ),
      size: 'md',
    });

    try {
      // Set a maximum time for the logout process (reduced to 5 seconds total)
      const logoutPromise = logout();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Logout timeout')), 5000)
      );

      await Promise.race([logoutPromise, timeoutPromise]);
    } catch (error: any) {
      // Even if logout fails, still proceed with local cleanup
      if (error.message === 'Logout timeout') {
        showError(t('signOutTimeout' as any), { title: t('error') });
      } else {
        showError(t('signOutError'), { title: t('error') });
      }

      // Force redirect to sign-in after a brief delay
      setTimeout(() => {
        router.push('/auth/sign-in');
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      className="h-auto w-full justify-start p-0 font-medium text-gray-700 outline-none focus-within:text-gray-600 hover:text-gray-900 focus-visible:ring-0"
      variant="text"
      onClick={handleSignOut}
      disabled={isLoading}
    >
      {t('signOut')}
    </Button>
  );
};

export default SignOut;
