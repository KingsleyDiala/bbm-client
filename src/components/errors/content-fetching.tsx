'use client';

'use client';

import React from 'react';
import { TbServerOff } from 'react-icons/tb';
import { Text } from 'rizzui';
import { useCommonTranslation } from '@/hooks/use-translation';

interface FetchingErrorProps {
  message?: string;
}

const FetchingError: React.FC<FetchingErrorProps> = ({ message }) => {
  const { t } = useCommonTranslation();
  const errorMessage = message || t('toast.errors.loadError');
  return (
    <div className="flex h-full w-full flex-col items-center justify-center pb-8 pt-7">
      <TbServerOff size={90} />
      <Text className="mt-4 text-[15px]">{errorMessage}</Text>
    </div>
  );
};

export default FetchingError;
