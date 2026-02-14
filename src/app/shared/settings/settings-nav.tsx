'use client';

import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { Text } from '@/components/ui/text';
import { useLayout } from '@/hooks/use-layout';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { useBerylliumSidebars } from '@/layouts/beryllium/beryllium-utils';
import type { SettingsTab } from './einstellungen-view';

interface SettingsNavProps {
  activeTab: SettingsTab;
  setActiveTab: (tab: SettingsTab) => void;
  showSecurity?: boolean;
}

export default function SettingsNav({
  activeTab,
  setActiveTab,
  showSecurity = false,
}: SettingsNavProps) {
  const t = useTranslations('common.settings.tabs');
  const { layout } = useLayout();
  const { expandedLeft } = useBerylliumSidebars();

  const tabs: { key: SettingsTab; label: string }[] = [
    { key: 'general', label: t('general') },
    { key: 'layout', label: t('layout') },
    { key: 'colors', label: t('colors') },
    ...(showSecurity ? [{ key: 'security' as SettingsTab, label: t('security') }] : []),
  ];

  return (
    <div
      className={cn(
        'sticky z-20 -mx-4 -mt-4 border-b border-gray-200 bg-gray-0 px-4 py-0 font-medium text-gray-500 sm:-mt-2 md:-mx-5 md:px-5 lg:-mx-8 lg:mt-0 lg:px-8 xl:-mx-6 xl:px-6 2xl:top-20 3xl:-mx-[33px] 3xl:px-[33px] 4xl:-mx-10 4xl:px-10',
        layout === LAYOUT_OPTIONS.LITHIUM
          ? 'top-[66px] sm:top-[70px] md:top-[73px]'
          : layout === LAYOUT_OPTIONS.BERYLLIUM
          ? 'top-[62px] sm:top-[72px] 2xl:top-[72px]'
          : 'top-[62px] md:top-[71px]',
        layout === LAYOUT_OPTIONS.BERYLLIUM &&
          expandedLeft &&
          'xl:-ms-1 xl:px-0 3xl:-ms-2 3xl:ps-0 4xl:-ms-2'
      )}
    >
      <div className="relative flex items-center overflow-hidden">
        <div className="flex h-[52px] items-start overflow-hidden">
          <div className="-mb-7 flex w-full gap-3 overflow-x-auto scroll-smooth pb-7 md:gap-5 lg:gap-8">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'group relative cursor-pointer whitespace-nowrap py-2.5 font-medium text-gray-500 before:absolute before:bottom-0 before:left-0 before:z-[1] before:h-0.5 before:bg-primary before:transition-all hover:text-gray-900',
                  activeTab === tab.key
                    ? 'text-primary before:visible before:w-full before:opacity-100'
                    : 'before:invisible before:w-0 before:opacity-0'
                )}
              >
                <Text
                  as="span"
                  className="inline-flex rounded-md px-2.5 py-1.5 transition-all duration-200 group-hover:bg-gray-100/70"
                >
                  {tab.label}
                </Text>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
