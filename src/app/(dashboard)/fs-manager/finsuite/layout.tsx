'use client';

import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import FinSuitePageNavigation from '@/app/shared/finsuite/finsuite-page-navigation';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import { useQuery } from 'react-query';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import toast from 'react-hot-toast';
import priceListItemApi from '@/data/api/fs-manager/finSuite/price-list-items-api';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import useClassStore from 'store/fs-manager/class-store';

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
  const priceListStore = usePriceListStore();
  const classStore = useClassStore();

  // Define a function to fetch price lists data
  const fetchPriceLists = async () => {
    const response = await priceListApi.getAll();
    return response.data;
  };

  // Define a function to fetch price list items data
  const fetchPriceListItems = async () => {
    const response = await priceListItemApi.getAll({});
    return response.data;
  };

  // Define a function to fetch classes data
  const fetchClasses = async () => {
    const response = await classApi.getAll();
    return response.data;
  };

  useQuery('price-lists', fetchPriceLists, {
    // Cache settings: data remains fresh for 5 minutes, cached for 30 minutes
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes

    // Enable suspense mode for smoother UI loading
    suspense: true,

    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 1 * 60 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => {
      priceListStore.setPriceLists(data);
    },
    onError: (error: unknown) => {
      const errorMessage =
        (error as Error).message ||
        'An error occurred while loading price list data.';
      priceListStore.setError((error as Error).message);
      toast.error(`Preislisten konnten nicht geladen werden: ${errorMessage}`);
      console.error('Error fetching price lists:', error);
    },
    onSettled: () => {
      priceListStore.setIsLoading(false);
    },
  });

  useQuery('price-list-items', fetchPriceListItems, {
    // Cache settings: data remains fresh for 5 minutes, cached for 30 minutes
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes

    // Enable suspense mode for smoother UI loading
    suspense: true,

    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 1 * 60 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => {
      priceListStore.setPriceListItems(data);
    },
    onError: (error: unknown) => {
      const errorMessage =
        (error as Error).message ||
        'An error occurred while loading price list data.';
      priceListStore.setError((error as Error).message);
      toast.error(
        `Preislistenartikel konnten nicht geladen werden: ${errorMessage}`
      );
      console.error('Error fetching price list items:', error);
    },
    onSettled: () => {
      priceListStore.setIsLoading(false);
    },
  });

  useQuery('classes', fetchClasses, {
    // Cache settings: data remains fresh for 5 minutes, cached for 30 minutes
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes

    // Enable suspense mode for smoother UI loading
    suspense: true,

    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 1 * 60 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => {
      classStore.setClasses(data);
    },
    onError: (error: unknown) => {
      const errorMessage =
        (error as Error).message ||
        'An error occurred while loading classes data.';
      classStore.setClassError((error as Error).message);
      toast.error(`Klassen konnten nicht geladen werden: ${errorMessage}`);
      console.error('Error fetching classes:', error);
    },
    onSettled: () => {
      classStore.setIsClassLoading(false);
    },
  });

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <FinSuitePageNavigation />
      {children}
    </>
  );
}
