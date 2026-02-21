'use client';

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { useTranslations } from 'next-intl';
import {
  PiStudentFill,
  PiUsersFill,
  PiCalendarCheckFill,
  PiMoneyFill,
  PiGearFill,
  PiChartLineUpFill,
  PiBookOpenFill,
} from 'react-icons/pi';
import type { IconType } from 'react-icons';

interface FeatureItem {
  key: string;
  icon: IconType;
  color: string;
}

const ADMIN_FEATURES: FeatureItem[] = [
  { key: 'students', icon: PiStudentFill, color: 'text-blue-500 bg-blue-50' },
  {
    key: 'instructors',
    icon: PiUsersFill,
    color: 'text-emerald-500 bg-emerald-50',
  },
  {
    key: 'scheduling',
    icon: PiCalendarCheckFill,
    color: 'text-violet-500 bg-violet-50',
  },
  { key: 'billing', icon: PiMoneyFill, color: 'text-amber-500 bg-amber-50' },
  {
    key: 'masterData',
    icon: PiGearFill,
    color: 'text-gray-500 bg-gray-100',
  },
  {
    key: 'reports',
    icon: PiChartLineUpFill,
    color: 'text-rose-500 bg-rose-50',
  },
];

const INSTRUCTOR_FEATURES: FeatureItem[] = [
  {
    key: 'calendar',
    icon: PiCalendarCheckFill,
    color: 'text-violet-500 bg-violet-50',
  },
  { key: 'students', icon: PiStudentFill, color: 'text-blue-500 bg-blue-50' },
  {
    key: 'lessons',
    icon: PiBookOpenFill,
    color: 'text-emerald-500 bg-emerald-50',
  },
];

interface WizardStepFeaturesProps {
  isInstructor: boolean;
  onNext: () => void;
}

export default function WizardStepFeatures({
  isInstructor,
  onNext,
}: WizardStepFeaturesProps) {
  const t = useTranslations('onboarding.wizard.features');

  const features = useMemo(
    () => (isInstructor ? INSTRUCTOR_FEATURES : ADMIN_FEATURES),
    [isInstructor]
  );

  return (
    <div className="space-y-5 px-2">
      <div className="text-center">
        <Title as="h3" className="text-lg font-semibold text-gray-1000">
          {t('title')}
        </Title>
        <Text className="mt-1 text-sm text-gray-500">{t('subtitle')}</Text>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {features.map((feature) => {
          const Icon = feature.icon;
          const [textColor, bgColor] = feature.color.split(' ');
          return (
            <div
              key={feature.key}
              className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bgColor}`}
              >
                <Icon className={`h-5 w-5 ${textColor}`} />
              </div>
              <div className="min-w-0">
                <Text className="font-medium text-gray-1000">
                  {t(`${feature.key}.title`)}
                </Text>
                <Text className="mt-0.5 text-xs leading-relaxed text-gray-500">
                  {t(`${feature.key}.description`)}
                </Text>
              </div>
            </div>
          );
        })}
      </div>

      <Button color="primary" className="w-full" size="lg" onClick={onNext}>
        {t('continue')}
      </Button>
    </div>
  );
}
