'use client';

import { Button } from '@/components/ui/button';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAlert } from '@/hooks/use-alert';
import { Spinner } from '@heroui/react';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

const SignOut = () => {
  const [isLoading, setIsLoading] = useState(false);
  const showAlert = useAlert();
  const { t } = useCommonTranslation();
  const { logout } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    console.log('🖱️ User clicked sign out button');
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

    console.log('🚀 Starting logout process...');

    try {
      // Set a maximum time for the logout process (reduced to 5 seconds total)
      const logoutPromise = logout();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Logout timeout')), 5000)
      );

      await Promise.race([logoutPromise, timeoutPromise]);
      console.log('✅ Logout completed successfully');
    } catch (error: any) {
      console.error('❌ SignOut error:', error);

      // Even if logout fails, still proceed with local cleanup
      if (error.message === 'Logout timeout') {
        console.warn('⏰ Frontend logout timeout reached');
        toast.error('Sign out is taking too long. Redirecting...');
      } else {
        toast.error(t('signOutError'));
      }

      // Force redirect to sign-in after a brief delay
      console.log('🔄 Forcing redirect due to error...');
      setTimeout(() => {
        router.push('/auth/sign-in');
      }, 1000);
    } finally {
      console.log('🏁 Sign out process finished');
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
