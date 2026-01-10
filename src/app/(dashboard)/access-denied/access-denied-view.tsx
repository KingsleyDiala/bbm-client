'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PiArrowLeftBold, PiHouseLineBold } from 'react-icons/pi';
import AccessDeniedImage from '@/assets/errors/403.svg';
import { usePagesTranslation } from '@/hooks/use-translation';

export default function AccessDeniedView() {
  const { t } = usePagesTranslation();
  const router = useRouter();

  const handleGoBack = () => {
    // Check if there's history to go back to
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-200px)] flex-col items-center justify-center px-6">
      <div className="mx-auto max-w-lg text-center">
        {/* 403 Image */}
        <Image
          src={AccessDeniedImage}
          alt="Access Denied"
          className="mx-auto mb-8 aspect-square max-w-[280px] lg:max-w-[320px]"
        />

        {/* Title */}
        <h1 className="mb-3 text-2xl font-bold text-gray-1000 lg:text-3xl">
          {t('accessDenied.title')}
        </h1>

        {/* Subtitle */}
        <p className="mb-2 text-base text-gray-600 lg:text-lg">
          {t('accessDenied.subtitle')}
        </p>

        {/* Description / Contact Admin hint */}
        <p className="mb-8 text-sm text-gray-500">
          {t('accessDenied.description')}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            variant="outline"
            size="lg"
            onClick={handleGoBack}
            className="w-full sm:w-auto"
          >
            <PiArrowLeftBold className="mr-2 text-lg" />
            {t('accessDenied.goBack')}
          </Button>

          <Button
            color="primary"
            size="lg"
            onClick={() => router.push('/')}
            className="w-full sm:w-auto"
          >
            <PiHouseLineBold className="mr-2 text-lg" />
            {t('accessDenied.backToHome')}
          </Button>
        </div>
      </div>
    </div>
  );
}
