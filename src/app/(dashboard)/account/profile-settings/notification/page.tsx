import NotificationSettingsView from '@/app/shared/account-settings/notification-settings';
import { metaObject } from '@/config/site.config';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.navigation.notifications')),
  };
}

export default function IntegrationSettingsFormPage() {
  return <NotificationSettingsView />;
}
