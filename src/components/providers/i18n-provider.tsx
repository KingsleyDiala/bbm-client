'use client';

import { useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';
import { Spinner } from '@heroui/react';

interface I18nProviderProps {
  children: React.ReactNode;
}

export default function I18nProvider({ children }: I18nProviderProps) {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize i18n on client side and wait for it to be ready
    const initI18n = async () => {
      try {
        if (!i18n.isInitialized) {
          await i18n.loadLanguages(['de', 'en']);
          // Wait for the initial language resources to load
          await new Promise<void>((resolve) => {
            if (i18n.isInitialized) {
              resolve();
            } else {
              const handleInitialized = () => {
                i18n.off('initialized', handleInitialized);
                resolve();
              };
              i18n.on('initialized', handleInitialized);
            }
          });
        }
      } catch (error) {
        console.error('Failed to initialize i18n:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initI18n();
  }, []);

  // Show loading state briefly while i18n initializes
  // This prevents hydration mismatches
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" variant="dots" color="primary" />
      </div>
    );
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
