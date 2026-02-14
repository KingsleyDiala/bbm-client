'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import PageHeader from '@/app/shared/page-header';
import SettingsNav from '@/app/shared/settings/settings-nav';
import GeneralSettings from '@/app/shared/settings/tabs/general-settings';
import LayoutSettings from '@/app/shared/settings/tabs/layout-settings';
import ColorSettings from '@/app/shared/settings/tabs/color-settings';
import SecurityEnforcementView from '@/app/shared/settings/security-settings-view';
import { useAuth } from '@/hooks/use-auth';

export type SettingsTab = 'general' | 'layout' | 'colors' | 'security';

const STORAGE_KEY = 'einstellungen-active-tab';

function getStoredTab(): SettingsTab {
  if (typeof window === 'undefined') return 'general';
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'general' || stored === 'layout' || stored === 'colors' || stored === 'security') {
    return stored;
  }
  return 'general';
}

export default function EinstellungenView() {
  const t = useTranslations('common.settings');
  const { can } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [mounted, setMounted] = useState(false);

  // Load persisted tab on mount
  useEffect(() => {
    setActiveTab(getStoredTab());
    setMounted(true);
  }, []);

  // Persist tab changes
  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab);
    localStorage.setItem(STORAGE_KEY, tab);
  };

  const pageHeader = {
    title: t('title'),
    breadcrumb: [
      {
        href: '/',
        name: t('breadcrumb.dashboard'),
      },
      {
        name: t('title'),
      },
    ],
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralSettings />;
      case 'layout':
        return <LayoutSettings />;
      case 'colors':
        return <ColorSettings />;
      case 'security':
        return <SecurityEnforcementView />;
      default:
        return <GeneralSettings />;
    }
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <>
        <PageHeader
          title={pageHeader.title}
          breadcrumb={pageHeader.breadcrumb}
        />
        <div className="mt-6 animate-pulse">
          <div className="h-10 w-64 rounded bg-gray-200" />
          <div className="mt-6 h-64 rounded bg-gray-100" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <SettingsNav activeTab={activeTab} setActiveTab={handleTabChange} showSecurity={can.manageSystem()} />
      <div className="mt-6">{renderTabContent()}</div>
    </>
  );
}
