'use client';

import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import MasterPageNavigation from '@/app/shared/stammdaten/master-page-navigation';
import { branchesData } from '@/data/fahrschule/branches-data';
import { classesData } from '@/data/fahrschule/classes-data';
import useBranchStore from 'store/fs-manager/branch-store';
import useClassesStore from 'store/fs-manager/class-store';
import { useEffect } from 'react';

const pageHeader = {
  title: 'Master Page',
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
      href: routes.fsManager.fahrschueler.dashboard,
      name: 'Fs Manager',
    },
    {
      name: 'Master Page',
    },
  ],
};

export default function MasterPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useBranchStore();
  const classesStore = useClassesStore();

  async function fetchBranches() {
    store.setIsBranchLoading(true);
    await branchesData
      .getAll()
      .then((response) => {
        store.setBranches(response.data);
        store.setIsBranchLoading(false);
      })
      .catch((error) => {
        store.setBranchError(error);
        store.setIsBranchLoading(false);
      });
  }

  async function fetchClasses() {
    store.setIsBranchLoading(true);
    await classesData
      .getAll()
      .then((response) => {
        classesStore.setClasses(response.data);
        classesStore.setIsClassLoading(false);
      })
      .catch((error) => {
        classesStore.setClassError(error);
        classesStore.setIsClassLoading(false);
      });
  }

  useEffect(() => {
    fetchBranches();
    fetchClasses();
  }, []);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <MasterPageNavigation />
      {children}
    </>
  );
}
