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
} from 'react-icons/pi';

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

export const menuItems: MenuItemsType[] = [
  {
    id: '1',
    name: 'Übersicht',
    type: 'link',
    popoverContentClassName: 'flex flex-col',
    dropdownItems: [
      {
        name: 'Fahrschule',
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
    name: 'Apps Kit',
    type: 'enhance',
    popoverContentClassName: 'w-[670px] min-h-[336px]',
    dropdownItems: [
      {
        name: 'FS Manager',
        description: '"Shop Smart, Click Quick: Your One-Stop Solution!"',
        icon: <GiSteeringWheel className="h-5 w-5" />,
        subMenuItems: [
          {
            name: 'Fahrschüler',
            href: routes.fsManager.students.index,
          },
          {
            name: 'Fahrlehrer',
            href: routes.fsManager.instructors.index,
          },
          {
            name: 'Fahrzeuge',
            href: routes.fsManager.vehicles.index,
          },
          {
            name: 'Weiterbildung',
            href: routes.fsManager.furtherTraining,
          },
          {
            name: 'Kostenträger',
            href: routes.fsManager.costCarriers.index,
          },
          {
            name: 'Prüfungsplaner',
            href: routes.fsManager.examPlanner.index,
          },
          {
            name: 'Kursplanner',
            href: routes.fsManager.coursePlanner.index,
          },
          {
            name: 'Kontrolle',
            href: routes.fsManager.control,
          },
          {
            name: 'Erfassung',
            href: routes.fsManager.entry,
          },
          {
            name: 'DataSuite',
            href: routes.fsManager.dataSuite,
          },
          {
            name: 'FinSuite',
            href: routes.fsManager.finSuite.index,
          },
          {
            name: 'Stammdaten',
            href: routes.fsManager.masterData.index,
          },
        ],
      },
      // {
      //   name: 'Kalendar',
      //   href: routes.eventCalendar,
      //   icon: (
      //     <span>
      //       <PiCalendarDuotone className="h-5 w-5" />
      //     </span>
      //   ),
      // },
      {
        name: 'Datei-Manager',
        href: routes.file.manager,
        icon: (
          <span>
            <PiFolderNotchDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Rechnungen',
        description: 'Rechnungen erstellen und verwalten',
        icon: <PiCurrencyDollarDuotone className="h-5 w-5" />,
        subMenuItems: [
          {
            name: 'Übersicht',
            href: routes.invoice.home,
          },
          {
            name: 'Erstellen',
            href: routes.invoice.create,
          },
          {
            name: 'Kunden',
            href: routes.invoice.customers,
          },
          {
            name: 'Produkte',
            href: routes.invoice.products,
          },
          // NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
          // {
          //   name: 'Wiederkehrend',
          //   href: routes.invoice.recurring,
          // },
          {
            name: 'Einstellungen',
            href: routes.invoice.settings,
          },
        ],
      },
    ],
  },
  {
    id: '4',
    name: 'Konto',
    type: 'link',
    popoverContentClassName: 'grid grid-cols-2 w-[460px] gap-x-2',
    dropdownItems: [
      {
        name: 'Kontoeinstellungen',
        href: routes.account.profileSettings,
        icon: (
          <span>
            <PiUserGearDuotone className="h-5 w-5" />
          </span>
        ),
      },
      // {
      //   name: 'Notification Preference',
      //   href: routes.forms.notificationPreference,
      //   icon: (
      //     <span>
      //       <NotificationSettingsIcon className="h-5 w-5" />
      //     </span>
      //   ),
      // },
      {
        name: 'Persönliche Infos',
        href: routes.account.personalInformation,
        icon: (
          <span>
            <PiUserDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Users & Berechtigungen',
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
    name: 'Einstellungen',
    type: 'link',
    dropdownItems: [
      {
        name: 'Allgemein',
        href: routes.settings.index,
        icon: (
          <span className="text-gray-500">
            <PiGearDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Datenaufbewahrung',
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
    name: 'Hilfe',
    type: 'link',
    dropdownItems: [
      {
        name: 'Startseite',
        href: routes.helpCenter.index,
        icon: (
          <span className="text-gray-500">
            <PiLifebuoyDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'FAQs',
        href: routes.helpCenter.faqs,
        icon: (
          <span className="text-gray-500">
            <PiLifebuoyDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Anleitungen',
        href: routes.helpCenter.guides,
        icon: (
          <span className="text-gray-500">
            <PiLifebuoyDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Support',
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
