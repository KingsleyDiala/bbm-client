import PersonalInfoView from '@/app/shared/account-settings/personal-info';
import { metaObject } from '@/config/site.config';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.profileSettings.title')),
  };
}

export default function ProfileSettingsFormPage() {
  return <PersonalInfoView />;
}
