import { routes } from '@/config/routes';
import {
  PiCalendarPlusDuotone,
  PiMagnifyingGlassDuotone,
  PiUserDuotone,
  PiUserGearDuotone,
  PiLayoutDuotone,
  PiFolderLockDuotone,
} from 'react-icons/pi';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import { IoColorPaletteOutline } from 'react-icons/io5';
import { MdOutlineLightMode } from 'react-icons/md';

// Note: do not add href in the label object, it is rendering as label
export const menuItems = [
  // label start
  {
    name: 'Übersicht',
  },
  // label end
  {
    name: 'Fahrschule',
    href: routes.executive.dashboard,
    icon: <GiOverdrive />,
    badge: '',
  },

  // label start
  {
    name: 'Apps Kit',
  },
  // label end

  // {
  //   name: 'Invoice',
  //   href: '#',
  //   icon: <PiCurrencyDollarDuotone />,
  //   dropdownItems: [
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
  // {
  //   name: 'File Manager',
  //   href: routes.file.manager,
  //   icon: <PiFolderNotchDuotone />,
  // },
  {
    name: 'FS Manager',
    href: '#',
    icon: <GiSteeringWheel />,
    dropdownItems: [
      {
        name: 'Fahrschüler',
        href: routes.fsManager.fahrschueler.index,
        badge: '',
      },
      {
        name: 'Fahrlehrer',
        href: routes.fsManager.fahrlehrer.index,
        badge: '',
      },
      {
        name: 'Fahrzeuge',
        href: routes.fsManager.fahrzeuge.index,
        badge: '',
      },
      {
        name: 'Kalender',
        href: routes.fsManager.calendar,
        badge: '',
      },
      // {
      //   name: 'Weiterbildung',
      //   href: routes.fsManager.weiterbildung,
      //   badge: '',
      // },
      {
        name: 'Kostenträger',
        href: routes.fsManager.kostentraeger.index,
        badge: '',
      },
      {
        name: 'Prüfungsplaner',
        href: routes.fsManager.pruefungsplaner.index,
        badge: '',
      },
      {
        name: 'Kursplanner',
        href: routes.fsManager.kursplanner.index,
        badge: '',
      },
      // {
      //   name: 'Kontrolle',
      //   href: routes.fsManager.kontrolle,
      //   badge: '',
      // },
      // {
      //   name: 'Erfassung',
      //   href: routes.fsManager.erfassung,
      //   badge: '',
      // },
      // {
      //   name: 'DataSuite',
      //   href: routes.fsManager.dataSuite,
      //   badge: '',
      // },
      {
        name: 'FinSuite',
        href: routes.fsManager.finSuite.index,
        badge: '',
      },
      {
        name: 'Stammdaten',
        href: routes.fsManager.stammdaten.index,
        badge: '',
      },
    ],
  },
  {
    name: 'Kalendar',
    href: routes.eventCalendar,
    icon: <PiCalendarPlusDuotone />,
  },
  // {
  //   name: 'Roles & Permissions',
  //   href: routes.rolesPermissions,
  //   icon: <PiFolderLockDuotone />,
  // },

  // label start
  {
    name: 'Suchen & Filtern',
  },
  {
    name: 'Suche',
    icon: <PiMagnifyingGlassDuotone />,
    index: 'search',
    href: routes.eventCalendar,
  },
  // label end
  // label start
  {
    name: 'Konto',
  },
  {
    name: 'Persönliche Informationen',
    href: routes.account.personalInformation,
    icon: <PiUserDuotone />,
  },
  {
    name: 'Kontoeinstellungen',
    href: routes.account.profileSettings,
    icon: <PiUserGearDuotone />,
  },
  {
    name: 'Benutzer & Berechtigungen',
    href: routes.account.usersPermissions,
    icon: <PiFolderLockDuotone />,
  },
  // label end
  // label start
  {
    name: 'Einstellungen',
  },
  {
    name: 'Layout',
    href: routes.settings.layout,
    icon: <PiLayoutDuotone />,
  },
  {
    name: 'Farben',
    href: routes.settings.colors,
    icon: <IoColorPaletteOutline />,
  },
  {
    name: 'Erscheinungsbild',
    href: routes.settings.appearance,
    icon: <MdOutlineLightMode />,
  },
  // label end
];
