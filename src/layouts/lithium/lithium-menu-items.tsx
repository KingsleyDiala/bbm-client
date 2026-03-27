'use client';

import { routes } from '@/config/routes';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import {
  PiCurrencyDollarDuotone,
  PiFolderLockDuotone,
  PiFolderNotchDuotone,
  PiGearDuotone,
  PiUserGearDuotone,
  PiLifebuoyDuotone,
  PiEnvelopeDuotone,
  PiAddressBookDuotone,
} from 'react-icons/pi';
import React, { useMemo } from 'react';
import { useNavigationTranslation } from '@/hooks/use-translation';
import { WEBSITE_MENU_ITEMS } from '@/layouts/shared/website-menu-items';

export interface SubMenuItemType {
  name: string;
  description?: string;
  href: string;
}

export interface DropdownItemType {
  name: string;
  icon: JSX.Element;
  href?: string;
  description?: string;
  subMenuItems?: SubMenuItemType[];
}

export type menuType = 'link' | 'collapse' | 'enhance';

export interface MenuItemsType {
  id: string;
  name: string;
  type: menuType;
  popoverContentClassName?: string;
  dropdownItems?: DropdownItemType[];
}

export function useTranslatedMenuItems(): MenuItemsType[] {
  const { t } = useNavigationTranslation();

  return useMemo(() => [
    {
      id: '1',
      name: t('sectionLabels.overview'),
      type: 'link',
      popoverContentClassName: 'flex flex-col',
      dropdownItems: [
        {
          name: t('menu.drivingSchool'),
          href: routes.drivingSchool,
          icon: (
            <span>
              <GiOverdrive className="h-5 w-5" />
            </span>
          ),
        },
      ],
    },
    {
      id: '2',
      name: t('sectionLabels.appsKit'),
      type: 'enhance',
      popoverContentClassName: 'w-[670px] min-h-[336px]',
      dropdownItems: [
        {
          name: t('menu.fsManager'),
          description: t('fsManager.description'),
          icon: <GiSteeringWheel className="h-5 w-5" />,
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
          icon: <PiEnvelopeDuotone className="h-5 w-5" />,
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
          icon: <PiCurrencyDollarDuotone className="h-5 w-5" />,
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
          icon: (
            <span>
              <PiAddressBookDuotone className="h-5 w-5" />
            </span>
          ),
        },
        {
          name: t('menu.fileManager'),
          href: routes.file.manager,
          icon: (
            <span>
              <PiFolderNotchDuotone className="h-5 w-5" />
            </span>
          ),
        },
      ],
    },
    {
      id: '4',
      name: t('sectionLabels.account'),
      type: 'link',
      popoverContentClassName: 'grid grid-cols-2 w-[460px] gap-x-2',
      dropdownItems: [
        {
          name: t('menu.accountSettings'),
          href: routes.account.profileSettings,
          icon: (
            <span>
              <PiUserGearDuotone className="h-5 w-5" />
            </span>
          ),
        },
        {
          name: t('menu.rolesPermissions'),
          href: routes.account.rolePermission,
          icon: (
            <span>
              <PiFolderLockDuotone className="h-5 w-5" />
            </span>
          ),
        },
      ],
    },
    {
      id: '5',
      name: t('sectionLabels.settings'),
      type: 'link',
      dropdownItems: [
        {
          name: t('settings.general'),
          href: routes.settings.index,
          icon: (
            <span className="text-gray-500">
              <PiGearDuotone className="h-5 w-5" />
            </span>
          ),
        },
        {
          name: t('settings.dataRetention'),
          href: routes.settings.dataRetention,
          icon: (
            <span className="text-gray-500">
              <PiFolderLockDuotone className="h-5 w-5" />
            </span>
          ),
        },
      ],
    },
    {
      id: '6',
      name: t('sectionLabels.website'),
      type: 'link',
      dropdownItems: WEBSITE_MENU_ITEMS.map((item) => ({
        name: t(item.translationKey as any),
        href: item.href,
        icon: (
          <span className="text-gray-500">
            {React.createElement(item.icon, { className: 'h-5 w-5' })}
          </span>
        ),
      })),
    },
    {
      id: '7',
      name: t('sectionLabels.helpCenter'),
      type: 'link',
      dropdownItems: [
        {
          name: t('helpCenter.home'),
          href: routes.helpCenter.index,
          icon: (
            <span className="text-gray-500">
              <PiLifebuoyDuotone className="h-5 w-5" />
            </span>
          ),
        },
        {
          name: t('helpCenter.faqs'),
          href: routes.helpCenter.faqs,
          icon: (
            <span className="text-gray-500">
              <PiLifebuoyDuotone className="h-5 w-5" />
            </span>
          ),
        },
        {
          name: t('helpCenter.guides'),
          href: routes.helpCenter.guides,
          icon: (
            <span className="text-gray-500">
              <PiLifebuoyDuotone className="h-5 w-5" />
            </span>
          ),
        },
        {
          name: t('helpCenter.support'),
          href: routes.helpCenter.support,
          icon: (
            <span className="text-gray-500">
              <PiLifebuoyDuotone className="h-5 w-5" />
            </span>
          ),
        },
      ],
    },
  ], [t]);
}

