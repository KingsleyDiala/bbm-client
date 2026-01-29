import { routes } from '@/config/routes';
import {
  PiCurrencyDollarDuotone,
  PiUserGear,
  PiUser,
  PiFolderLock,
  PiMagnifyingGlass,
  PiLayout,
  PiFolderNotchDuotone,
  PiLifebuoy,
} from 'react-icons/pi';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import { IoColorPaletteOutline } from 'react-icons/io5';
import { MdOutlineLightMode } from 'react-icons/md';

// Note: do not add href in the label object, it is rendering as label
export const menuItems = [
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
  // {
  //   name: 'Kalendar',
  //   href: routes.eventCalendar,
  //   icon: <PiCalendarPlus />,
  // },
  {
    name: 'navigation:menu.fileManager',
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
    name: 'navigation:sectionLabels.searchFilter',
  },
  {
    name: 'navigation:menu.search',
    href: routes.searchAndFilter.realEstate,
    icon: <PiMagnifyingGlass />,
    index: 'search',
  },
  // label end
  // label start
  {
    name: 'navigation:sectionLabels.account',
  },
  {
    name: 'navigation:breadcrumbs.personalInformation',
    href: routes.searchAndFilter.realEstate,
    icon: <PiUser />,
  },
  {
    name: 'navigation:menu.accountSettings',
    href: routes.searchAndFilter.realEstate,
    icon: <PiUserGear />,
  },
  {
    name: 'navigation:menu.rolesPermissions',
    href: routes.rolesPermissions,
    icon: <PiFolderLock />,
  },
  // label end
  // label start
  {
    name: 'navigation:sectionLabels.settings',
  },
  {
    name: 'navigation:menu.layout',
    href: routes.searchAndFilter.realEstate,
    icon: <PiLayout />,
  },
  {
    name: 'navigation:menu.colors',
    href: routes.searchAndFilter.realEstate,
    icon: <IoColorPaletteOutline />,
  },
  {
    name: 'navigation:menu.appearance',
    href: routes.searchAndFilter.realEstate,
    icon: <MdOutlineLightMode />,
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
