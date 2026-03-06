import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import RequestsPageNavigation from '@/app/shared/requests/requests-page-navigation';
import { getLocale, getTranslations } from 'next-intl/server';

export default async function RequestsPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'navigation' });

  const pageHeader = {
    title: t('fsManager.requests'),
    breadcrumb: [
      { href: routes.home, name: 'Home' },
      { href: '/fs-manager', name: 'Apps' },
      { href: routes.fsManager.students.index, name: 'Fs Manager' },
      { name: t('fsManager.requests') },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <RequestsPageNavigation />
      {children}
    </>
  );
}
