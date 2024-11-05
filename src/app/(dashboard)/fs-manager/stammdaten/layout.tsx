'use client';

import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import MasterPageNavigation from '@/app/shared/stammdaten/master-page-navigation';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import useClassesStore from 'store/fs-manager/stammdaten/class-store';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import { useQuery } from 'react-query';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';

const pageHeader = {
  title: 'Master Page',
  breadcrumb: [
    { href: routes.home, name: 'Home' },
    { href: '/fs-manager', name: 'Apps' },
    { href: routes.fsManager.fahrschueler.index, name: 'Fs Manager' },
    { name: 'Master Page' },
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

  // Fetch branches
  useQuery('branches', branchApi.getAll, {
    onSuccess: (data) => {
      store.setBranches(data.data);
    },
    onError: (error) => {
      store.setBranchError(error);
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  // Fetch classes
  useQuery('fetch-all-classes', classApi.getAll, {
    onSuccess: (data) => {
      classesStore.setClasses(data.data);
    },
    onError: (error) => {
      classesStore.setClassError(error);
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  // Fetch payment methods
  useQuery('paymentMethods', paymentMethodApi.getAll, {
    onSuccess: (data) => {
      paymentMethodsStore.setPaymentMethods(data.data);
    },
    onError: (error) => {
      paymentMethodsStore.setPaymentMethodError(error);
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  // Fetch TUV branches
  useQuery('tuvBranches', tuvApi.getAll, {
    onSuccess: (data) => {
      tuvStore.setTuvs(data.data);
    },
    onError: (error) => {
      tuvStore.setTuvError(error);
    },
    refetchOnWindowFocus: true,
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s
  });

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <MasterPageNavigation />
      {children}
    </>
  );
}
