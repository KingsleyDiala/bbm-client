import PasswordSettingsView from '@/app/shared/account-settings/password-settings';
import { metaObject } from '@/config/site.config';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.navigation.password')),
  };
}

export default function ProfileSettingsFormPage() {
  return <PasswordSettingsView />;
}
