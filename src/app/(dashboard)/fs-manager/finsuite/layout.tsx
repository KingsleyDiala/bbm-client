'use client';

import { useEffect } from 'react';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import FinSuitePageNavigation from '@/app/shared/finsuite/finsuite-page-navigation';
import { useQuery } from '@tanstack/react-query';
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

  const classesQuery = useQuery({
    queryKey: [QUERY_KEYS.CLASSES],
    queryFn: () => classApi.getAll(),
  });

  // Handle classes query success/error
  useEffect(() => {
    if (classesQuery.data) {
      classStore.setClasses(classesQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classesQuery.data]);

  useEffect(() => {
    if (classesQuery.error) {
      toast.error(`Klassen konnten nicht geladen werden`);
    }
  }, [classesQuery.error]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <FinSuitePageNavigation />
      {children}
    </>
  );
}
