import { routes } from '@/config/routes';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import {
  PiFolderLockDuotone,
  PiFolderNotchDuotone,
  PiLayoutDuotone,
  PiUserDuotone,
  PiUserGearDuotone,
} from 'react-icons/pi';
import { MdOutlineLightMode } from 'react-icons/md';
import { IoColorPaletteOutline } from 'react-icons/io5';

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
        href: routes.fsManager.fahrschule,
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
            href: routes.fsManager.fahrschueler.index,
          },
          {
            name: 'Fahrlehrer',
            href: routes.fsManager.fahrlehrer.index,
          },
          {
            name: 'Fahrzeuge',
            href: routes.fsManager.fahrzeuge.index,
          },
          {
            name: 'Weiterbildung',
            href: routes.fsManager.weiterbildung,
          },
          {
            name: 'Kostenträger',
            href: routes.fsManager.kostentraeger.index,
          },
          {
            name: 'Prüfungsplaner',
            href: routes.fsManager.pruefungsplaner.index,
          },
          {
            name: 'Kursplanner',
            href: routes.fsManager.kursplanner.index,
          },
          {
            name: 'Kontrolle',
            href: routes.fsManager.kontrolle,
          },
          {
            name: 'Erfassung',
            href: routes.fsManager.erfassung,
          },
          {
            name: 'DataSuite',
            href: routes.fsManager.dataSuite,
          },
          {
            name: 'FinSuite',
            href: routes.fsManager.finSuite.priceList.index,
          },
          {
            name: 'Stammdaten',
            href: routes.fsManager.stammdaten.index,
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
      // {
      //   name: 'Invoice',
      //   description: 'Professional-looking invoices for each customer order',
      //   icon: <InvoiceIcon className="h-5 w-5" />,
      //   subMenuItems: [
      //     {
      //       name: 'List',
      //       href: routes.invoice.home,
      //     },
      //     {
      //       name: 'Details',
      //       href: routes.invoice.details(DUMMY_ID),
      //     },
      //     {
      //       name: 'Create',
      //       href: routes.invoice.create,
      //     },
      //     {
      //       name: 'Edit',
      //       href: routes.invoice.edit(DUMMY_ID),
      //     },
      //   ],
      // },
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
    popoverContentClassName: 'grid grid-cols-2 w-[400px] gap-x-1',
    dropdownItems: [
      {
        name: 'Layout',
        href: routes.settings.layout,
        icon: (
          <span className="text-gray-500">
            <PiLayoutDuotone className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Farben',
        href: routes.settings.colors,
        icon: (
          <span>
            <IoColorPaletteOutline className="h-5 w-5" />
          </span>
        ),
      },
      {
        name: 'Erscheinungsbild',
        href: routes.settings.appearance,
        icon: (
          <span>
            <MdOutlineLightMode className="h-5 w-5" />
          </span>
        ),
      },
    ],
  },
];
