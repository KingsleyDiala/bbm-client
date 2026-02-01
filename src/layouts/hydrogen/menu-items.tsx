import { routes } from '@/config/routes';
import {
  PiMagnifyingGlassDuotone,
  PiUserDuotone,
  PiFolderLockDuotone,
  PiFolderNotchDuotone,
  PiGearDuotone,
  PiCurrencyDollarDuotone,
  PiLifebuoyDuotone,
  PiEnvelopeDuotone,
} from 'react-icons/pi';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';

// Note: do not add href in the label object, it is rendering as label
export const menuItems = [
  // label start
  {
    name: 'Übersicht',
  },
  // label end
  {
    name: 'Fahrschule',
    href: routes.drivingSchool,
    icon: <GiOverdrive />,
    badge: '',
  },

  // label start
  {
    name: 'Apps Kit',
  },
  // label end

  {
    name: 'Rechnungen',
    href: '#',
    icon: <PiCurrencyDollarDuotone />,
    dropdownItems: [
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
    name: 'E-Mail',
    href: '#',
    icon: <PiEnvelopeDuotone />,
    dropdownItems: [
      {
        name: 'Posteingang',
        href: routes.email.inbox,
      },
      {
        name: 'Verfassen',
        href: routes.email.compose,
      },
      {
        name: 'Gesendet',
        href: routes.email.sent,
      },
      {
        name: 'Entwürfe',
        href: routes.email.drafts,
      },
      {
        name: 'Vorlagen',
        href: routes.email.templates,
      },
      {
        name: 'Einstellungen',
        href: routes.email.settings,
      },
    ],
  },
  {
    name: 'FS Manager',
    href: '#',
    icon: <GiSteeringWheel />,
    dropdownItems: [
      {
        name: 'Fahrschüler',
        href: routes.fsManager.students.index,
        badge: '',
      },
      {
        name: 'Fahrlehrer',
        href: routes.fsManager.instructors.index,
        badge: '',
      },
      {
        name: 'Fahrzeuge',
        href: routes.fsManager.vehicles.index,
        badge: '',
      },
      {
        name: 'Kalender',
        href: routes.fsManager.calendar,
        badge: '',
      },
      // {
      //   name: 'Weiterbildung',
      //   href: routes.fsManager.furtherTraining,
      //   badge: '',
      // },
      {
        name: 'Kostenträger',
        href: routes.fsManager.costCarriers.index,
        badge: '',
      },
      {
        name: 'Prüfungsplaner',
        href: routes.fsManager.examPlanner.index,
        badge: '',
      },
      {
        name: 'Kursplanner',
        href: routes.fsManager.coursePlanner.index,
        badge: '',
      },
      // {
      //   name: 'Kontrolle',
      //   href: routes.fsManager.control,
      //   badge: '',
      // },
      // {
      //   name: 'Erfassung',
      //   href: routes.fsManager.entry,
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
        href: routes.fsManager.masterData.index,
        badge: '',
      },
    ],
  },
  // {
  //   name: 'Kalendar',
  //   href: routes.eventCalendar,
  //   icon: <PiCalendarPlusDuotone />,
  // },
  {
    name: 'Datei-Manager',
    href: routes.file.manager,
    icon: <PiFolderNotchDuotone />,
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
    name: 'Kontoeinstellungen',
    href: routes.account.profileSettings,
    icon: <PiUserDuotone />,
  },
  {
    name: 'Rollen & Berechtigungen',
    href: routes.account.rolePermission,
    icon: <PiFolderLockDuotone />,
  },
  // label end
  // label start
  {
    name: 'Einstellungen',
  },
  {
    name: 'App-Einstellungen',
    href: '#',
    icon: <PiGearDuotone />,
    dropdownItems: [
      {
        name: 'Allgemein',
        href: routes.settings.index,
        badge: '',
      },
      {
        name: 'Datenaufbewahrung',
        href: routes.settings.dataRetention,
        badge: '',
      },
    ],
  },
  // label end
  // label start
  {
    name: 'Hilfe',
  },
  {
    name: 'Hilfecenter',
    href: '#',
    icon: <PiLifebuoyDuotone />,
    dropdownItems: [
      {
        name: 'Startseite',
        href: routes.helpCenter.index,
      },
      {
        name: 'FAQs',
        href: routes.helpCenter.faqs,
      },
      {
        name: 'Anleitungen',
        href: routes.helpCenter.guides,
      },
      {
        name: 'Support',
        href: routes.helpCenter.support,
      },
    ],
  },
  // label end
];
