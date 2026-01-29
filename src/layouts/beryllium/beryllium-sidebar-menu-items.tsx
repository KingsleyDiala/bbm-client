import { routes } from '@/config/routes';
import {
  PiCalendarPlus,
  PiCurrencyDollarDuotone,
  PiMagnifyingGlass,
  PiUser,
  PiUserGear,
  PiFolderLock,
  PiGear,
  PiLifebuoy,
} from 'react-icons/pi';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';

// Note: do not add href in the label object, it is rendering as label
export const berylliumSidebarMenuItems = [
  // label start
  {
    name: 'navigation:sectionLabels.overview',
  },
  // label end
  {
    name: 'navigation:menu.fahrschule',
    href: routes.drivingSchool,
    icon: <GiOverdrive />,
    badge: '',
  },

  // label start
  {
    name: 'navigation:sectionLabels.appsKit',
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
    name: 'navigation:menu.fsManager',
    href: '#',
    icon: <GiSteeringWheel />,
    dropdownItems: [
      {
        name: 'navigation:fsManager.fahrschueler',
        href: routes.fsManager.students.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.fahrlehrer',
        href: routes.fsManager.instructors.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.fahrzeuge',
        href: routes.fsManager.vehicles.index,
        badge: '',
      },
      {
        name: 'Weiterbildung',
        href: routes.fsManager.furtherTraining,
        badge: '',
      },
      {
        name: 'navigation:fsManager.kostentraeger',
        href: routes.fsManager.costCarriers.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.pruefungsplaner',
        href: routes.fsManager.examPlanner.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.kursplanner',
        href: routes.fsManager.coursePlanner.index,
        badge: '',
      },
      {
        name: 'Kontrolle',
        href: routes.fsManager.control,
        badge: '',
      },
      {
        name: 'Erfassung',
        href: routes.fsManager.entry,
        badge: '',
      },
      {
        name: 'DataSuite',
        href: routes.fsManager.dataSuite,
        badge: '',
      },
      {
        name: 'navigation:fsManager.finSuite',
        href: routes.fsManager.finSuite.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.stammdaten',
        href: routes.fsManager.masterData.index,
        badge: '',
      },
    ],
  },
  {
    name: 'navigation:fsManager.kalender',
    href: routes.eventCalendar,
    icon: <PiCalendarPlus />,
  },
    // {
  //   name: 'Roles & Permissions',
  //   href: routes.rolesPermissions,
  //   icon: <PiFolderLockDuotone />,
  // },

  // label start
  {
    name: 'navigation:sectionLabels.searchFilter',
  },
  // label end
  {
    name: 'navigation:menu.search',
    icon: <PiMagnifyingGlass />,
    index: 'search',
    href: routes.eventCalendar,
  },
  // label start
  {
    name: 'navigation:sectionLabels.account',
  },
  {
    name: 'navigation:breadcrumbs.personalInformation',
    href: routes.account.personalInformation,
    icon: <PiUser />,
  },
  {
    name: 'navigation:menu.accountSettings',
    href: routes.account.profileSettings,
    icon: <PiUserGear />,
  },
  {
    name: 'navigation:menu.rolesPermissions',
    href: routes.account.rolePermission,
    icon: <PiFolderLock />,
  },
  // label end
  // label start
  {
    name: 'navigation:sectionLabels.settings',
  },
  {
    name: 'navigation:menu.appSettings',
    href: '#',
    icon: <PiGear />,
    dropdownItems: [
      {
        name: 'navigation:settings.general',
        href: routes.settings.index,
        badge: '',
      },
      {
        name: 'navigation:settings.dataRetention',
        href: routes.settings.dataRetention,
        badge: '',
      },
    ],
  },
  // label end
  // label start
  {
    name: 'navigation:sectionLabels.helpCenter',
  },
  {
    name: 'navigation:menu.helpCenter',
    href: '#',
    icon: <PiLifebuoy />,
    dropdownItems: [
      {
        name: 'navigation:helpCenter.home',
        href: routes.helpCenter.index,
        badge: '',
      },
      {
        name: 'navigation:helpCenter.faqs',
        href: routes.helpCenter.faqs,
        badge: '',
      },
      {
        name: 'navigation:helpCenter.guides',
        href: routes.helpCenter.guides,
        badge: '',
      },
      {
        name: 'navigation:helpCenter.support',
        href: routes.helpCenter.support,
        badge: '',
      },
    ],
  },
  // label end
];
