'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { Text, Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { useOnboarding } from '@/hooks/use-onboarding';
import {
  useOnboardingChecklist,
  type ChecklistItem,
} from '@/hooks/api/use-onboarding-checklist';
import {
  PiCheckCircleFill,
  PiCircleBold,
  PiArrowRightBold,
  PiXBold,
} from 'react-icons/pi';

export default function GettingStartedChecklist() {
  const { shouldShowChecklist, dismissChecklist, isDismissingChecklist } =
    useOnboarding();
  const { items, completedCount, totalCount, allCompleted } =
    useOnboardingChecklist();
  const t = useTranslations('onboarding.checklist');

  const handleDismiss = useCallback(async () => {
    await dismissChecklist();
  }, [dismissChecklist]);

  // Hide if: checklist shouldn't show, no items, or ALL items are complete
  if (!shouldShowChecklist || totalCount === 0 || allCompleted) {
    return null;
  }

  const progress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="mb-6 rounded-xl border border-gray-200 bg-gray-0 p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <Title as="h4" className="text-base font-semibold text-gray-1000">
              {t('title')}
            </Title>
            <Text className="text-xs text-gray-500">
              {t('subtitle', {
                completed: completedCount,
                total: totalCount,
              })}
            </Text>
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-gray-100">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                allCompleted ? 'bg-green-500' : 'bg-primary'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <Button
          variant="text"
          size="sm"
          className="text-gray-400 hover:text-gray-600"
          onClick={handleDismiss}
          isLoading={isDismissingChecklist}
        >
          <PiXBold className="h-4 w-4" />
          <span className="ml-1 text-xs">{t('dismiss')}</span>
        </Button>
      </div>

      {/* Checklist items */}
      <div className="space-y-1">
        {items.map((item) => (
          <ChecklistRow key={item.key} item={item} t={t} />
        ))}
      </div>
    </div>
  );
}

function ChecklistRow({
  item,
  t,
}: {
  item: ChecklistItem;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <Link
      href={item.href}
      className={cn(
        'group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
        item.completed
          ? 'opacity-60'
          : 'hover:bg-gray-50'
      )}
    >
      {item.completed ? (
        <PiCheckCircleFill className="h-5 w-5 shrink-0 text-green-500" />
      ) : (
        <PiCircleBold className="h-5 w-5 shrink-0 text-gray-300 group-hover:text-primary" />
      )}
      <Text
        className={cn(
          'flex-1 text-sm',
          item.completed
            ? 'text-gray-500 line-through'
            : 'text-gray-700 group-hover:text-gray-1000'
        )}
      >
        {t(item.key)}
      </Text>
      {!item.completed && (
        <PiArrowRightBold className="h-3.5 w-3.5 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100" />
      )}
    </Link>
  );
}
