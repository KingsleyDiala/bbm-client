'use client';

import { useEffect } from 'react';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import FinSuitePageNavigation from '@/app/shared/finsuite/finsuite-page-navigation';
import { useQuery } from '@tanstack/react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import priceListItemApi from '@/data/api/fs-manager/finSuite/price-list-items-api';
import useClassStore from 'store/fs-manager/class-store';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
      href: routes.fsManager.students.index,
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
  const t = useTranslations('errors');
  const classStore = useClassStore();
  const priceListStore = usePriceListStore();
  const { showError } = useFeedbackModal();

  const classesQuery = useQuery({
    queryKey: [QUERY_KEYS.CLASSES],
    queryFn: () => classApi.getAll(),
  });

  const priceListsQuery = useQuery({
    queryKey: [QUERY_KEYS.PRICE_LISTS],
    queryFn: () => priceListApi.getAll(),
  });

  const priceListItemsQuery = useQuery({
    queryKey: [QUERY_KEYS.PRICE_LIST_ITEMS],
    queryFn: () => priceListItemApi.getAll(),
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
      showError(t('loadClassesFailed'), { title: t('error') });
    }
  }, [classesQuery.error, t, showError]);

  // Handle price lists query success/error
  useEffect(() => {
    if (priceListsQuery.data) {
      priceListStore.setPriceLists(priceListsQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceListsQuery.data]);

  useEffect(() => {
    if (priceListsQuery.error) {
      showError(t('loadPriceListsFailed'), { title: t('error') });
    }
  }, [priceListsQuery.error, t, showError]);

  // Handle price list items query success/error
  useEffect(() => {
    if (priceListItemsQuery.data) {
      priceListStore.setPriceListItems(priceListItemsQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceListItemsQuery.data]);

  useEffect(() => {
    if (priceListItemsQuery.error) {
      showError(t('loadPriceListItemsFailed'), { title: t('error') });
    }
  }, [priceListItemsQuery.error, t, showError]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <FinSuitePageNavigation />
      {children}
    </>
  );
}
