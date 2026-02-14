'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import PageHeader from '@/app/shared/page-header';
import { Tab } from '@headlessui/react';
import cn from '@/utils/class-names';
import ConfigsTab from './configs-tab';
import CleanupTab from './cleanup-tab';
import LogsTab from './logs-tab';
import HoldsTab from './holds-tab';

type RetentionTab = 'configs' | 'cleanup' | 'logs' | 'holds';

const TABS: RetentionTab[] = ['configs', 'cleanup', 'logs', 'holds'];

export default function DataRetentionView() {
  const t = useTranslations('retention');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const pageHeader = {
    title: t('pageHeader.title'),
    breadcrumb: [
      {
        href: '/',
        name: t('pageHeader.breadcrumbHome'),
      },
      {
        name: t('pageHeader.breadcrumbCurrent'),
      },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <div className="mt-6">
        <Tab.Group selectedIndex={selectedIndex} onChange={setSelectedIndex}>
          <Tab.List className="flex gap-2 border-b border-gray-200 pb-px">
            {TABS.map((tab) => (
              <Tab
                key={tab}
                className={({ selected }) =>
                  cn(
                    'px-4 py-2.5 text-sm font-medium outline-none transition-colors',
                    '-mb-px border-b-2',
                    selected
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  )
                }
              >
                {t(`tabs.${tab}`)}
              </Tab>
            ))}
          </Tab.List>

          <Tab.Panels className="mt-6">
            <Tab.Panel>
              <ConfigsTab />
            </Tab.Panel>
            <Tab.Panel>
              <CleanupTab />
            </Tab.Panel>
            <Tab.Panel>
              <LogsTab />
            </Tab.Panel>
            <Tab.Panel>
              <HoldsTab />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </>
  );
}
