'use client';

import { routes } from '@/config/routes';
import {
  PiMagnifyingGlassDuotone,
  PiUserDuotone,
  PiGearDuotone,
  PiFolderLockDuotone,
  PiFolderNotchDuotone,
  PiAddressBookDuotone,
  PiCurrencyDollarDuotone,
  PiLifebuoyDuotone,
  PiEnvelopeDuotone,
  PiGlobeDuotone,
} from 'react-icons/pi';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import { useMemo } from 'react';
import { useNavigationTranslation } from '@/hooks/use-translation';
import { WEBSITE_MENU_ITEMS } from '@/layouts/shared/website-menu-items';

export interface MenuItem {
  name: string;
  href?: string;
  icon?: React.ReactNode;
  badge?: string;
  index?: string;
  dropdownItems?: {
    name: string;
    href: string;
    badge?: string;
  }[];
}

export function useTranslatedMenuItems(): MenuItem[] {
  const { t } = useNavigationTranslation();

  return useMemo(() => [
    // Overview section
    {
      name: t('sectionLabels.overview'),
    },
    {
      name: t('menu.drivingSchool'),
      href: routes.drivingSchool,
      icon: <GiOverdrive />,
      badge: '',
    },

    // Apps Kit section
    {
      name: t('sectionLabels.appsKit'),
    },
    {
      name: t('menu.fsManager'),
      href: '#',
      icon: <GiSteeringWheel />,
      dropdownItems: [
        {
          name: t('fsManager.students'),
          href: routes.fsManager.students.index,
          badge: '',
        },
        {
          name: t('fsManager.instructors'),
          href: routes.fsManager.instructors.index,
          badge: '',
        },
        {
          name: t('fsManager.vehicles'),
          href: routes.fsManager.vehicles.index,
          badge: '',
        },
        {
          name: t('fsManager.calendar'),
          href: routes.fsManager.calendar,
          badge: '',
        },
        {
          name: t('fsManager.costCarriers'),
          href: routes.fsManager.costCarriers.index,
          badge: '',
        },
        {
          name: t('fsManager.examPlanner'),
          href: routes.fsManager.examPlanner.index,
          badge: '',
        },
        {
          name: t('fsManager.coursePlanner'),
          href: routes.fsManager.coursePlanner.index,
          badge: '',
        },
        {
          name: t('fsManager.finSuite'),
          href: routes.fsManager.finSuite.index,
          badge: '',
        },
        {
          name: t('fsManager.masterData'),
          href: routes.fsManager.masterData.index,
          badge: '',
        },
        {
          name: t('fsManager.requests' as any),
          href: routes.fsManager.requests.index,
          badge: '',
        },
      ],
    },
    {
      name: t('menu.invoices'),
      href: '#',
      icon: <PiCurrencyDollarDuotone />,
      dropdownItems: [
        {
          name: t('invoices.overview'),
          href: routes.invoice.home,
          badge: '',
        },
        {
          name: t('invoices.create'),
          href: routes.invoice.create,
          badge: '',
        },
        {
          name: t('invoices.customers'),
          href: routes.invoice.customers,
          badge: '',
        },
        {
          name: t('invoices.products'),
          href: routes.invoice.products,
          badge: '',
        },
        // NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
        // {
        //   name: t('invoices.recurring'),
        //   href: routes.invoice.recurring,
        //   badge: '',
        // },
        {
          name: t('invoices.settings'),
          href: routes.invoice.settings,
          badge: '',
        },
      ],
    },
    {
      name: t('menu.email'),
      href: '#',
      icon: <PiEnvelopeDuotone />,
      dropdownItems: [
        {
          name: t('email.inbox'),
          href: routes.email.inbox,
          badge: '',
        },
        {
          name: t('email.compose'),
          href: routes.email.compose,
          badge: '',
        },
        {
          name: t('email.sent'),
          href: routes.email.sent,
          badge: '',
        },
        {
          name: t('email.drafts'),
          href: routes.email.drafts,
          badge: '',
        },
        {
          name: t('email.templates'),
          href: routes.email.templates,
          badge: '',
        },
        {
          name: t('email.settings'),
          href: routes.email.settings,
          badge: '',
        },
      ],
    },
    {
      name: t('contacts'),
      href: routes.contacts.index,
      icon: <PiAddressBookDuotone />,
    },
    {
      name: t('menu.fileManager'),
      href: routes.file.manager,
      icon: <PiFolderNotchDuotone />,
    },

    // Search & Filter section
    {
      name: t('sectionLabels.searchFilter'),
    },
    {
      name: t('menu.search'),
      icon: <PiMagnifyingGlassDuotone />,
      index: 'search',
      href: routes.eventCalendar,
    },

    // Account section
    {
      name: t('sectionLabels.account'),
    },
    {
      name: t('menu.accountSettings'),
      href: routes.account.profileSettings,
      icon: <PiUserDuotone />,
    },
    {
      name: t('menu.rolesPermissions'),
      href: routes.account.rolePermission,
      icon: <PiFolderLockDuotone />,
    },

    // Settings section
    {
      name: t('sectionLabels.settings'),
    },
    {
      name: t('menu.appSettings'),
      href: '#',
      icon: <PiGearDuotone />,
      dropdownItems: [
        {
          name: t('settings.general'),
          href: routes.settings.index,
          badge: '',
        },
        {
          name: t('settings.dataRetention'),
          href: routes.settings.dataRetention,
          badge: '',
        },
      ],
    },

    // Website CMS section
    {
      name: t('sectionLabels.website'),
    },
    {
      name: t('menu.website'),
      href: '#',
      icon: <PiGlobeDuotone />,
      dropdownItems: WEBSITE_MENU_ITEMS.map((item) => ({
        name: t(item.translationKey as any),
        href: item.href,
      })),
    },

    // Help Center section
    {
      name: t('sectionLabels.helpCenter'),
    },
    {
      name: t('menu.helpCenter'),
      href: '#',
      icon: <PiLifebuoyDuotone />,
      dropdownItems: [
        {
          name: t('helpCenter.home'),
          href: routes.helpCenter.index,
          badge: '',
        },
        {
          name: t('helpCenter.faqs'),
          href: routes.helpCenter.faqs,
          badge: '',
        },
        {
          name: t('helpCenter.guides'),
          href: routes.helpCenter.guides,
          badge: '',
        },
        {
          name: t('helpCenter.support'),
          href: routes.helpCenter.support,
          badge: '',
        },
      ],
    },
  ], [t]);
}

