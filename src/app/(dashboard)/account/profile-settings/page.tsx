import ComprehensiveProfileView from '@/app/shared/account-settings/comprehensive-profile';
import { metaObject } from '@/config/site.config';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.profileSettings.title')),
  };
}

export default function ProfileSettingsFormPage() {
  return <ComprehensiveProfileView />;
}
