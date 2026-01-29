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
  PiUser,
  PiFolderLock,
  PiFileImage,
  PiLifebuoy,
} from 'react-icons/pi';
import { IoSettingsOutline } from 'react-icons/io5';
import { atom } from 'jotai';
import { GiSteeringWheel } from 'react-icons/gi';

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

export const berylliumMenuItems: MenuItemsType[] = [
  {
    id: '1',
    name: 'Home',
    title: 'Übersicht',
    icon: PiHouse,
    menuItems: [
      {
        name: 'Fahrschule',
        href: routes.executive.dashboard,
        icon: GiSteeringWheel,
        badge: 'Neu',
      },
    ],
  },
  {
    id: '2',
    name: 'Apps',
    title: 'Apps Kit',
    icon: PiLightning,
    menuItems: [
      {
        name: 'FS Manager',
        description: 'Fahrschule Verwaltungssoftware.',
        icon: PiCar,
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

      {
        name: 'Rechnungen',
        description: 'Rechnungen erstellen und verwalten',
        icon: PiCurrencyDollar,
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
      {
        name: 'Datei-Manager',
        description:
          'Organisieren, Zugreifen und Freigeben von digitalen Daten.',
        icon: PiFileImage,
        subMenuItems: [
          {
            name: 'Files',
            href: routes.file.dashboard,
          },
          {
            name: 'Manage Files',
            href: routes.file.manager,
          },
        ],
      },
    ],
  },
  {
    id: '3',
    name: 'Suche',
    title: 'Suchen & Filtern',
    icon: PiMagnifyingGlass,
    menuItems: [],
  },
  {
    id: '4',
    name: 'Konto',
    title: 'Kontoeinstellungen',
    icon: PiUserCircle,
    menuItems: [
      {
        name: 'Persönliche Informationen',
        href: routes.account.personalInformation,
        icon: PiUser,
        badge: '',
      },
      {
        name: 'Kontoeinstellungen',
        href: routes.account.profileSettings,
        icon: PiUserGear,
        badge: '',
      },
      {
        name: 'Benutzer & Berechtigungen',
        href: routes.account.personalInformation,
        icon: PiFolderLock,
        badge: '',
      },
    ],
  },
  {
    id: '5',
    name: 'Einst.',
    title: 'App-Einstellungen',
    icon: IoSettingsOutline,
    menuItems: [
      {
        name: 'Allgemein',
        href: routes.settings.index,
        icon: IoSettingsOutline,
        badge: '',
      },
      {
        name: 'Datenaufbewahrung',
        href: routes.settings.dataRetention,
        icon: PiFolderLock,
        badge: '',
      },
    ],
  },
  {
    id: '6',
    name: 'Hilfe',
    title: 'Hilfecenter',
    icon: PiLifebuoy,
    menuItems: [
      {
        name: 'Startseite',
        href: routes.helpCenter.index,
        icon: PiLifebuoy,
        badge: '',
      },
      {
        name: 'FAQs',
        href: routes.helpCenter.faqs,
        icon: PiLifebuoy,
        badge: '',
      },
      {
        name: 'Anleitungen',
        href: routes.helpCenter.guides,
        icon: PiLifebuoy,
        badge: '',
      },
      {
        name: 'Support',
        href: routes.helpCenter.support,
        icon: PiLifebuoy,
        badge: '',
      },
    ],
  },
];
export const berylliumMenuItemAtom = atom(berylliumMenuItems[0]);
