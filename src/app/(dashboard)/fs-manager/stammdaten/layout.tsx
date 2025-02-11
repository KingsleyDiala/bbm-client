import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import MasterPageNavigation from '@/app/shared/stammdaten/master-page-navigation';

const pageHeader = {
  title: 'Stammdaten',
  breadcrumb: [
    { href: routes.home, name: 'Home' },
    { href: '/fs-manager', name: 'Apps' },
    { href: routes.fsManager.fahrschueler.index, name: 'Fs Manager' },
    { name: 'Stammdaten' },
  ],
};

export default function MasterPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <MasterPageNavigation />
      {children}
    </>
  );
}
