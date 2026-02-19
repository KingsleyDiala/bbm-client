'use client';

import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { useTranslations } from 'next-intl';
import { PiRocketLaunchFill } from 'react-icons/pi';

interface WizardStepWelcomeProps {
  name: string;
  onNext: () => void;
}

export default function WizardStepWelcome({
  name,
  onNext,
}: WizardStepWelcomeProps) {
  const t = useTranslations('onboarding.wizard.welcome');

  return (
    <div className="flex flex-col items-center space-y-6 px-4 py-2 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <PiRocketLaunchFill className="h-10 w-10 text-primary" />
      </div>

      <div className="space-y-2">
        <Title as="h2" className="text-2xl font-bold text-gray-1000">
          {t('greeting', { name })}
        </Title>
        <Title as="h3" className="text-lg font-semibold text-primary">
          {t('title')}
        </Title>
      </div>

      <Text className="max-w-md text-sm leading-relaxed text-gray-500">
        {t('description')}
      </Text>

      <Button
        color="primary"
        className="w-full max-w-xs"
        size="lg"
        onClick={onNext}
      >
        {t('cta')}
      </Button>
    </div>
  );
}
