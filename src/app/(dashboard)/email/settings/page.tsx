'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { routes } from '@/config/routes';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  PiArrowLeft,
  PiEnvelope,
  PiTag,
  PiGear,
  PiCaretRight,
} from 'react-icons/pi';

interface SettingsItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}

function SettingsItem({
  icon,
  title,
  description,
  onClick,
}: SettingsItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-lg border border-gray-200 bg-gray-0 p-4 text-left transition-colors hover:bg-gray-50"
    >
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-medium text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <PiCaretRight className="h-5 w-5 flex-shrink-0 text-gray-400" />
    </button>
  );
}

/**
 * Email Settings Hub Page
 *
 * Central hub for email settings including:
 * - Email accounts management (admin)
 * - Label management
 * - General email preferences
 */
export default function EmailSettingsPage() {
  const router = useRouter();
  const t = useTranslations('email');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="min-h-[calc(100vh-180px)] rounded-lg border border-gray-200 bg-gray-0"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-4">
        <ActionIcon
          variant="text"
          size="sm"
          onClick={() => router.push(routes.email.home)}
          className="text-gray-600 hover:text-gray-900"
        >
          <PiArrowLeft className="h-5 w-5" />
        </ActionIcon>
        <h1 className="text-xl font-semibold text-gray-900">
          {t('settings.title')}
        </h1>
      </div>

      {/* Settings List */}
      <div className="space-y-3 p-6">
        {/* Email Accounts - Admin only */}
        <SettingsItem
          icon={<PiEnvelope className="h-5 w-5" />}
          title={t('settings.accounts.title')}
          description={t('settings.accounts.fullDescription')}
          onClick={() => router.push(routes.email.settingsAccounts)}
        />

        {/* Labels */}
        <SettingsItem
          icon={<PiTag className="h-5 w-5" />}
          title={t('settings.labels.title')}
          description={t('settings.labels.fullDescription')}
          onClick={() => router.push(routes.email.settingsLabels)}
        />

        {/* General Settings - Placeholder */}
        <SettingsItem
          icon={<PiGear className="h-5 w-5" />}
          title={t('settings.general.title')}
          description={t('settings.general.description')}
          onClick={() => {
            // TODO: Implement general settings
            console.log('General settings not yet implemented');
          }}
        />
      </div>
    </motion.div>
  );
}
