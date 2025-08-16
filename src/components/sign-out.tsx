'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAlert } from '@/hooks/use-alert';
import { Spinner } from '@heroui/react';

const SignOut = () => {
  const [isLoading, setIsLoading] = useState(false);
  const showAlert = useAlert();

  const handleSignOut = async () => {
    setIsLoading(true);

    // Show notification to user
    showAlert({
      title: 'Abmelden',
      description: (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Spinner size="lg" color="primary" />
          </div>
          <p className="mt-3 text-sm text-gray-600">
            <span>Du wirst abgemeldet.</span> Einen Moment bitte.
          </p>
        </div>
      ),
      size: 'md',
    });

    try {
      const previousUrl = window.location.href;
      await signOut({
        redirect: true,
        callbackUrl: previousUrl,
      });
    } catch (error: any) {
      toast.error(
        'Oops, da ist was schiefgelaufen beim Abmelden. Du wirst trotzdem abgemeldet.'
      );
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
      Abmelden
    </Button>
  );
};

export default SignOut;
