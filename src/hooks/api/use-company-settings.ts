import { useQuery } from 'react-query';
import {
  companySettingsData,
  TCompanySettings,
} from '@/data/api/helper/fahrschule/company-settings';
import { QUERY_KEYS } from '@/config/query-config';

/**
 * Hook to fetch company settings
 *
 * This hook provides access to the singleton company settings record
 * which includes company info, branding, banking details, and opening hours.
 */
export const useCompanySettings = () => {
  return useQuery<TCompanySettings, Error>(
    QUERY_KEYS.COMPANY_SETTINGS,
    async () => {
      const response = await companySettingsData.get();
      return response.data;
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes - company settings don't change often
      cacheTime: 30 * 60 * 1000, // 30 minutes cache
      refetchOnWindowFocus: false,
      retry: 2,
      onError: (error) => {
        console.error('Error fetching company settings:', error);
      },
    }
  );
};

/**
 * Helper to format opening hours for display
 */
export const formatOpeningHours = (
  settings: TCompanySettings | undefined
): { day: string; hours: string; isOpen: boolean }[] => {
  if (!settings) return [];

  const days = [
    { key: 'monday', label: 'Mo' },
    { key: 'tuesday', label: 'Di' },
    { key: 'wednesday', label: 'Mi' },
    { key: 'thursday', label: 'Do' },
    { key: 'friday', label: 'Fr' },
    { key: 'saturday', label: 'Sa' },
    { key: 'sunday', label: 'So' },
  ] as const;

  return days.map(({ key, label }) => {
    const isOpen = settings[`${key}_is_open` as keyof TCompanySettings] as boolean;
    const openTime = settings[`${key}_open_time` as keyof TCompanySettings] as string | null;
    const closeTime = settings[`${key}_close_time` as keyof TCompanySettings] as string | null;

    return {
      day: label,
      hours: isOpen && openTime && closeTime ? `${openTime} bis ${closeTime} Uhr` : 'Geschlossen',
      isOpen: Boolean(isOpen),
    };
  });
};

/**
 * Helper to format company address
 */
export const formatCompanyAddress = (settings: TCompanySettings | undefined) => {
  if (!settings) {
    return {
      line1: '',
      line2: '',
      line3: '',
      full: '',
    };
  }

  const parts = [
    settings.company_name,
    settings.address,
    [settings.postcode, settings.city].filter(Boolean).join(' '),
    settings.country,
  ].filter(Boolean);

  return {
    line1: settings.company_name || '',
    line2: settings.address || '',
    line3: [settings.postcode, settings.city].filter(Boolean).join(' '),
    full: parts.join(', '),
  };
};
