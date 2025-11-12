import PageHeader from '@/app/shared/page-header';
import ProfileSettingsNav from '@/app/shared/account-settings/navigation';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    title: t('account.settings.title'),
  };
}

export default function ProfileSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations('common.account.settings');

  const pageHeader = {
    title: t('title'),
    breadcrumb: [
      {
        href: '/',
        name: 'Home',
      },
      {
        name: t('title'),
      },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <ProfileSettingsNav />
      {children}
    </>
  );
}
