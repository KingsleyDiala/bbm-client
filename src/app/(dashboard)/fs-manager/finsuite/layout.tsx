'use client';

import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import FinSuitePageNavigation from '@/app/shared/finsuite/finsuite-page-navigation';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import useClassStore from 'store/fs-manager/class-store';
import { QUERY_KEYS } from '@/config/query-config';

const pageHeader = {
  title: 'FinSuite',
  breadcrumb: [
    {
      href: routes.home,
      name: 'Home',
    },
    {
      href: '/fs-manager',
      name: 'Apps',
    },
    {
      href: routes.fsManager.fahrschueler.index,
      name: 'Fs Manager',
    },
    {
      name: 'FinSuite',
    },
  ],
};

export default function FinSuitePageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const classStore = useClassStore();

  useQuery(QUERY_KEYS.CLASSES, {
    queryFn: () => classApi.getAll(),
    // Callbacks for success, error, and settled states
    onSuccess: (data) => {
      classStore.setClasses(data.data);
    },
    onError: () => toast.error(`Klassen konnten nicht geladen werden`),
  });

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <FinSuitePageNavigation />
      {children}
    </>
  );
}
