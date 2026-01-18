import PageHeader from '@/app/shared/page-header';
import ProfileSettingsNav from '@/app/shared/account-settings/navigation';
import { useTranslations } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const locale = await getLocale();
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
