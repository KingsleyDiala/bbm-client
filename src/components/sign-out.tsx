'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAlert } from '@/hooks/use-alert';
import { Spinner } from '@heroui/react';
import { useCommonTranslation } from '@/hooks/use-translation';

const SignOut = () => {
  const [isLoading, setIsLoading] = useState(false);
  const showAlert = useAlert();
  const { t } = useCommonTranslation();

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
      await signOut({
        redirect: true,
        callbackUrl: '/auth/sign-in',
      });
    } catch (error: any) {
      toast.error(t('signOutError'));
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
