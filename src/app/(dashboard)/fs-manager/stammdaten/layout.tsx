'use client';

import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import MasterPageNavigation from '@/app/shared/stammdaten/master-page-navigation';
import { branchesData } from '@/data/api/helper/fahrschule/branch';
import { classesData } from '@/data/api/helper/fahrschule/class';
import { paymentMethodApiHelper } from '@/data/api/helper/fahrschule/payment-methods-data';
import { tuvsData } from '@/data/api/helper/fahrschule/tuv';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassesStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import { useEffect } from 'react';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';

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
      href: routes.fsManager.fahrschueler.index,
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
  const paymentMethodsStore = usePaymentMethodStore();
  const tuvStore = useTuvStore();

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
    classesStore.setIsClassLoading(true);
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

  async function fetchPaymentMethods() {
    store.setIsBranchLoading(true);
    await paymentMethodApiHelper
      .getAll()
      .then((response) => {
        paymentMethodsStore.setPaymentMethods(response.data);
        paymentMethodsStore.setIsPaymentMethodLoading(false);
      })
      .catch((error) => {
        paymentMethodsStore.setPaymentMethodError(error);
        paymentMethodsStore.setIsPaymentMethodLoading(false);
      });
  }

  async function fetchTuvBranches() {
    tuvStore.setIsTuvLoading(true);
    await tuvsData
      .getAll()
      .then((response) => {
        tuvStore.setTuvs(response.data);
        tuvStore.setIsTuvLoading(false);
      })
      .catch((error) => {
        tuvStore.setTuvError(error);
        tuvStore.setIsTuvLoading(false);
      });
  }

  useEffect(() => {
    fetchPaymentMethods();
    fetchBranches();
    fetchClasses();
    fetchTuvBranches();
  }, []);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <MasterPageNavigation />
      {children}
    </>
  );
}
