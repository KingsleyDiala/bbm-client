'use client';

import { routes } from '@/config/routes';
import {
  PiMagnifyingGlassDuotone,
  PiUserDuotone,
  PiLayoutDuotone,
  PiFolderLockDuotone,
  PiFolderNotchDuotone,
} from 'react-icons/pi';
import { GiOverdrive, GiSteeringWheel } from 'react-icons/gi';
import { IoColorPaletteOutline } from 'react-icons/io5';
import { MdOutlineLightMode } from 'react-icons/md';
import { useNavigationTranslation } from '@/hooks/use-translation';

export interface MenuItem {
  name: string;
  href?: string;
  icon?: React.ReactNode;
  badge?: string;
  index?: string;
  dropdownItems?: {
    name: string;
    href: string;
    badge?: string;
  }[];
}

export function useTranslatedMenuItems(): MenuItem[] {
  const { t } = useNavigationTranslation();

  return [
    // Overview section
    {
      name: t('sectionLabels.overview'),
    },
    {
      name: t('menu.fahrschule'),
      href: routes.fsManager.fahrschule,
      icon: <GiOverdrive />,
      badge: '',
    },

    // Apps Kit section
    {
      name: t('sectionLabels.appsKit'),
    },
    {
      name: t('menu.fsManager'),
      href: '#',
      icon: <GiSteeringWheel />,
      dropdownItems: [
        {
          name: t('fsManager.fahrschueler'),
          href: routes.fsManager.fahrschueler.index,
          badge: '',
        },
        {
          name: t('fsManager.fahrlehrer'),
          href: routes.fsManager.fahrlehrer.index,
          badge: '',
        },
        {
          name: t('fsManager.fahrzeuge'),
          href: routes.fsManager.fahrzeuge.index,
          badge: '',
        },
        {
          name: t('fsManager.kalender'),
          href: routes.fsManager.calendar,
          badge: '',
        },
        {
          name: t('fsManager.kostentraeger'),
          href: routes.fsManager.kostentraeger.index,
          badge: '',
        },
        {
          name: t('fsManager.pruefungsplaner'),
          href: routes.fsManager.pruefungsplaner.index,
          badge: '',
        },
        {
          name: t('fsManager.kursplanner'),
          href: routes.fsManager.kursplanner.index,
          badge: '',
        },
        {
          name: t('fsManager.finSuite'),
          href: routes.fsManager.finSuite.priceList.index,
          badge: '',
        },
        {
          name: t('fsManager.stammdaten'),
          href: routes.fsManager.stammdaten.index,
          badge: '',
        },
      ],
    },
    {
      name: t('menu.fileManager'),
      href: routes.file.manager,
      icon: <PiFolderNotchDuotone />,
    },

    // Search & Filter section
    {
      name: t('sectionLabels.searchFilter'),
    },
    {
      name: t('menu.search'),
      icon: <PiMagnifyingGlassDuotone />,
      index: 'search',
      href: routes.eventCalendar,
    },

    // Account section
    {
      name: t('sectionLabels.account'),
    },
    {
      name: t('menu.accountSettings'),
      href: routes.account.profileSettings,
      icon: <PiUserDuotone />,
    },
    {
      name: t('menu.rolesPermissions'),
      href: routes.account.rolePermission,
      icon: <PiFolderLockDuotone />,
    },

    // Settings section
    {
      name: t('sectionLabels.settings'),
    },
    {
      name: t('menu.layout'),
      href: routes.settings.layout,
      icon: <PiLayoutDuotone />,
    },
    {
      name: t('menu.colors'),
      href: routes.settings.colors,
      icon: <IoColorPaletteOutline />,
    },
    {
      name: t('menu.appearance'),
      href: routes.settings.appearance,
      icon: <MdOutlineLightMode />,
    },
  ];
}
