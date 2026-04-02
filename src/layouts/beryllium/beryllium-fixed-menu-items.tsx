'use client';

import { routes } from '@/config/routes';
import { IconType } from 'react-icons/lib';
import {
  PiCurrencyDollar,
  PiHouse,
  PiLightning,
  PiCar,
  PiMagnifyingGlass,
  PiUserCircle,
  PiUserGear,
  PiFolderLock,
  PiFileImage,
  PiLifebuoy,
  PiEnvelopeDuotone,
  PiAddressBook,
  PiGlobe,
} from 'react-icons/pi';
import { WEBSITE_MENU_ITEMS } from '@/layouts/shared/website-menu-items';
import { IoSettingsOutline } from 'react-icons/io5';
import { atom } from 'jotai';
import { GiSteeringWheel } from 'react-icons/gi';
import { useMemo } from 'react';
import { useNavigationTranslation } from '@/hooks/use-translation';

export interface SubMenuItemType {
  name: string;
  description?: string;
  href: string;
  badge?: string;
}

export interface ItemType {
  name: string;
  icon: IconType;
  href?: string;
  description?: string;
  badge?: string;
  subMenuItems?: SubMenuItemType[];
}

export interface MenuItemsType {
  id: string;
  name: string;
  title: string;
  icon: IconType;
  href?: string;
  menuItems?: ItemType[];
}

export function useBerylliumMenuItems(): MenuItemsType[] {
  const { t } = useNavigationTranslation();

  return useMemo(() => [
    {
      id: '1',
      name: t('home'),
      title: t('sectionLabels.overview'),
      icon: PiHouse,
      menuItems: [
        {
          name: t('menu.drivingSchool'),
          href: routes.drivingSchool,
          icon: GiSteeringWheel,
          badge: '',
        },
      ],
    },
    {
      id: '2',
      name: t('sectionLabels.appsKit'),
      title: t('sectionLabels.appsKit'),
      icon: PiLightning,
      menuItems: [
        {
          name: t('menu.fsManager'),
          description: t('fsManager.description'),
          icon: PiCar,
          subMenuItems: [
            {
              name: t('fsManager.students'),
              href: routes.fsManager.students.index,
            },
            {
              name: t('fsManager.instructors'),
              href: routes.fsManager.instructors.index,
            },
            {
              name: t('fsManager.vehicles'),
              href: routes.fsManager.vehicles.index,
            },
            {
              name: t('fsManager.calendar'),
              href: routes.fsManager.calendar,
            },
            {
              name: t('fsManager.costCarriers'),
              href: routes.fsManager.costCarriers.index,
            },
            {
              name: t('fsManager.examPlanner'),
              href: routes.fsManager.examPlanner.index,
            },
            {
              name: t('fsManager.coursePlanner'),
              href: routes.fsManager.coursePlanner.index,
            },
            {
              name: t('fsManager.finSuite'),
              href: routes.fsManager.finSuite.index,
            },
            {
              name: t('fsManager.masterData'),
              href: routes.fsManager.masterData.index,
            },
            {
              name: t('fsManager.requests' as any),
              href: routes.fsManager.requests.index,
            },
          ],
        },
        {
          name: t('menu.email'),
          description: t('email.description'),
          icon: PiEnvelopeDuotone,
          subMenuItems: [
            {
              name: t('email.inbox'),
              href: routes.email.inbox,
            },
            {
              name: t('email.compose'),
              href: routes.email.compose,
            },
            {
              name: t('email.sent'),
              href: routes.email.sent,
            },
            {
              name: t('email.drafts'),
              href: routes.email.drafts,
            },
            {
              name: t('email.templates'),
              href: routes.email.templates,
            },
            {
              name: t('email.settings'),
              href: routes.email.settings,
            },
          ],
        },
        {
          name: t('menu.invoices'),
          description: t('invoices.description'),
          icon: PiCurrencyDollar,
          subMenuItems: [
            {
              name: t('invoices.overview'),
              href: routes.invoice.home,
            },
            {
              name: t('invoices.create'),
              href: routes.invoice.create,
            },
            {
              name: t('invoices.customers'),
              href: routes.invoice.customers,
            },
            {
              name: t('invoices.products'),
              href: routes.invoice.products,
            },
            // NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
            // {
            //   name: t('invoices.recurring'),
            //   href: routes.invoice.recurring,
            // },
            {
              name: t('invoices.settings'),
              href: routes.invoice.settings,
            },
          ],
        },
        {
          name: t('contacts'),
          href: routes.contacts.index,
          icon: PiAddressBook,
          badge: '',
        },
        {
          name: t('menu.fileManager'),
          href: routes.file.manager,
          icon: PiFileImage,
          badge: '',
        },
      ],
    },
    {
      id: '3',
      name: t('menu.search'),
      title: t('sectionLabels.searchFilter'),
      icon: PiMagnifyingGlass,
      menuItems: [],
    },
    {
      id: '4',
      name: t('sectionLabels.account'),
      title: t('sectionLabels.account'),
      icon: PiUserCircle,
      menuItems: [
        {
          name: t('menu.accountSettings'),
          href: routes.account.profileSettings,
          icon: PiUserGear,
          badge: '',
        },
        {
          name: t('menu.rolesPermissions'),
          href: routes.account.rolePermission,
          icon: PiFolderLock,
          badge: '',
        },
      ],
    },
    {
      id: '5',
      name: t('sectionLabels.settings'),
      title: t('menu.appSettings'),
      icon: IoSettingsOutline,
      menuItems: [
        {
          name: t('settings.general'),
          href: routes.settings.index,
          icon: IoSettingsOutline,
          badge: '',
        },
        {
          name: t('settings.dataRetention'),
          href: routes.settings.dataRetention,
          icon: PiFolderLock,
          badge: '',
        },
      ],
    },
    {
      id: '6',
      name: t('menu.website'),
      title: t('sectionLabels.website'),
      icon: PiGlobe,
      menuItems: WEBSITE_MENU_ITEMS.map((item) => ({
        name: t(item.translationKey as any),
        href: item.href,
        icon: item.icon,
      })),
    },
    {
      id: '7',
      name: t('menu.helpCenter'),
      title: t('sectionLabels.helpCenter'),
      icon: PiLifebuoy,
      menuItems: [
        {
          name: t('helpCenter.home'),
          href: routes.helpCenter.index,
          icon: PiLifebuoy,
          badge: '',
        },
        {
          name: t('helpCenter.faqs'),
          href: routes.helpCenter.faqs,
          icon: PiLifebuoy,
          badge: '',
        },
        {
          name: t('helpCenter.guides'),
          href: routes.helpCenter.guides,
          icon: PiLifebuoy,
          badge: '',
        },
        {
          name: t('helpCenter.support'),
          href: routes.helpCenter.support,
          icon: PiLifebuoy,
          badge: '',
        },
      ],
    },
  ], [t]);
}

export const berylliumMenuItemAtom = atom<MenuItemsType>({
  id: '1',
  name: '',
  title: '',
  icon: PiHouse,
  menuItems: [],
});
