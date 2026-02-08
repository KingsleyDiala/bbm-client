'use client';

import { routes } from '@/config/routes';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import {
  PiCurrencyDollarDuotone,
  PiFolderLockDuotone,
  PiFolderNotchDuotone,
  PiGearDuotone,
  PiUserDuotone,
  PiUserGearDuotone,
  PiLifebuoyDuotone,
  PiEnvelopeDuotone,
  PiAddressBookDuotone,
} from 'react-icons/pi';
import { useNavigationTranslation } from '@/hooks/use-translation';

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

  return [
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
          description: t('fsManager.description' as any) || 'Verwalten Sie Ihre Fahrschule',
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
              name: t('fsManager.deletionRequests' as any),
              href: routes.fsManager.masterData.deletionRequests.index,
            },
          ],
        },
        {
          name: t('menu.email' as any),
          description: t('email.description' as any) || 'E-Mail-Verwaltung',
          icon: <PiEnvelopeDuotone className="h-5 w-5" />,
          subMenuItems: [
            {
              name: t('email.inbox' as any),
              href: routes.email.inbox,
            },
            {
              name: t('email.compose' as any),
              href: routes.email.compose,
            },
            {
              name: t('email.sent' as any),
              href: routes.email.sent,
            },
            {
              name: t('email.drafts' as any),
              href: routes.email.drafts,
            },
            {
              name: t('email.templates' as any),
              href: routes.email.templates,
            },
            {
              name: t('email.settings' as any),
              href: routes.email.settings,
            },
          ],
        },
        {
          name: t('menu.invoices'),
          description: t('invoices.description' as any) || 'Rechnungen erstellen und verwalten',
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
          name: t('account.personalInformation' as any),
          href: routes.account.personalInformation,
          icon: (
            <span>
              <PiUserDuotone className="h-5 w-5" />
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
  ];
}

// Export for backward compatibility (but consumers should use the hook)
export const menuItems: MenuItemsType[] = [];
