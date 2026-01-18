import ProfileSettingsView from '@/app/shared/account-settings/profile-settings';
import { metaObject } from '@/config/site.config';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.navigation.profile')),
  };
}

export default function ProfileSettingsFormPage() {
  return <ProfileSettingsView />;
}
