'use client'

import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import MasterPageNavigation from '@/app/shared/fs-manager/master-page-navigation';
import { branchesData } from '@/data/fahrschule/branches-data';
import useBranchStore from 'store/fs-manager/branch-store';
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

  async function fetchBranches() {
    store.setIsBranchLoading(true);
    await branchesData.getAll()
      .then((response) => {
        store.setBranches(response.data);
        store.setIsBranchLoading(false);
      })
      .catch((error) => {
        store.setBranchError(error);
        store.setIsBranchLoading(false);
      });
  }

  useEffect( () => {
    fetchBranches();
  }, [])

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <MasterPageNavigation />
      {children}
    </>
  );
}
