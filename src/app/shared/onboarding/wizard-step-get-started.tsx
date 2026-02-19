'use client';

import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { useTranslations } from 'next-intl';
import { PiCheckCircleFill } from 'react-icons/pi';

interface WizardStepGetStartedProps {
  onComplete: () => void;
}

export default function WizardStepGetStarted({
  onComplete,
}: WizardStepGetStartedProps) {
  const t = useTranslations('onboarding.wizard.getStarted');

  return (
    <div className="flex flex-col items-center space-y-6 px-4 py-2 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
        <PiCheckCircleFill className="h-10 w-10 text-green-500" />
      </div>

      <div className="space-y-2">
        <Title as="h3" className="text-xl font-bold text-gray-1000">
          {t('title')}
        </Title>
        <Text className="max-w-md text-sm leading-relaxed text-gray-500">
          {t('description')}
        </Text>
      </div>

      <Button
        color="primary"
        className="w-full max-w-xs"
        size="lg"
        onClick={onComplete}
      >
        {t('cta')}
      </Button>
    </div>
  );
}
