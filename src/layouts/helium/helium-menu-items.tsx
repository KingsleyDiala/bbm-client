import { routes } from '@/config/routes';
import {
  PiUserGear,
  PiUser,
  PiFolderLock,
  PiMagnifyingGlass,
  PiLayout,
  PiFolderNotchDuotone,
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
    href: routes.fsManager.fahrschule,
    icon: <GiOverdrive />,
    badge: '',
  },

  // label start
  {
    name: 'navigation:sectionLabels.appsKit',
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
  {
    name: 'navigation:menu.fsManager',
    href: '#',
    icon: <GiSteeringWheel />,
    dropdownItems: [
      {
        name: 'navigation:fsManager.fahrschueler',
        href: routes.fsManager.fahrschueler.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.fahrlehrer',
        href: routes.fsManager.fahrlehrer.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.fahrzeuge',
        href: routes.fsManager.fahrzeuge.index,
        badge: '',
      },
      {
        name: 'Weiterbildung',
        href: routes.fsManager.weiterbildung,
        badge: '',
      },
      {
        name: 'navigation:fsManager.kostentraeger',
        href: routes.fsManager.kostentraeger.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.pruefungsplaner',
        href: routes.fsManager.pruefungsplaner.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.kursplanner',
        href: routes.fsManager.kursplanner.index,
        badge: '',
      },
      {
        name: 'Kontrolle',
        href: routes.fsManager.kontrolle,
        badge: '',
      },
      {
        name: 'Erfassung',
        href: routes.fsManager.erfassung,
        badge: '',
      },
      {
        name: 'DataSuite',
        href: routes.fsManager.dataSuite,
        badge: '',
      },
      {
        name: 'navigation:fsManager.finSuite',
        href: routes.fsManager.finSuite.priceList.index,
        badge: '',
      },
      {
        name: 'navigation:fsManager.stammdaten',
        href: routes.fsManager.stammdaten.index,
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
];
