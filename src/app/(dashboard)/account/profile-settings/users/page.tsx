import UsersTable from '@/app/shared/roles-permissions/users-table';
import { metaObject } from '@/config/site.config';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    ...metaObject(t('account.settings.navigation.users')),
  };
}

export default function UsersPage() {
  return <UsersTable />;
}
