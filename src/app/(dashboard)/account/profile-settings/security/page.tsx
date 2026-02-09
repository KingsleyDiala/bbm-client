import SecuritySettingsView from '@/app/shared/account-settings/security-settings';
import { metaObject } from '@/config/site.config';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.navigation.security')),
  };
}

export default function SecuritySettingsPage() {
  return <SecuritySettingsView />;
}
