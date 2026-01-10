'use client';

import React, { useEffect, useState } from 'react';
import { MdOutlineLightMode } from 'react-icons/md';
import cn from '@/utils/class-names';
import { useTheme } from 'next-themes';
import { BsMoonStarsFill } from 'react-icons/bs';
import { SlSettings } from 'react-icons/sl';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown ';
import { ActionIcon } from '@/components/ui/action-icon';
import { useTranslations } from 'next-intl';

const ThemeButtonSwitcher: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const t = useTranslations('common');

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Show placeholder until mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <ActionIcon
        aria-label="Appearance"
        variant="text"
        className="relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9"
      >
        <MdOutlineLightMode className="h-[22px] w-auto text-gray-400" />
      </ActionIcon>
    );
  }

  // Show sun icon for dark mode (to switch to light), moon icon for light mode (to switch to dark)
  const isDark = resolvedTheme === 'dark';

  const themeOptions = [
    {
      key: 'light',
      label: t('settings.theme.light'),
      icon: <MdOutlineLightMode className="h-5 w-5" />,
    },
    {
      key: 'dark',
      label: t('settings.theme.dark'),
      icon: <BsMoonStarsFill className="h-4 w-4" />,
    },
    {
      key: 'system',
      label: t('settings.theme.system'),
      icon: <SlSettings className="h-5 w-5" />,
    },
  ];

  return (
    <Dropdown
      trigger={
        <ActionIcon
          aria-label="Appearance"
          variant="text"
          className="relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9"
        >
          {isDark ? (
            <MdOutlineLightMode className="h-[22px] w-auto" />
          ) : (
            <BsMoonStarsFill className="h-[18px] w-auto" />
          )}
        </ActionIcon>
      }
      dropdownClassName="right-0 min-w-[220px] space-y-1 p-2"
    >
      {themeOptions.map((option) => (
        <DropdownItem key={option.key} activeClassName="bg-gray-100 rounded-lg">
          {({ active }) => (
            <div
              role="menuitem"
              onClick={() => setTheme(option.key)}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors',
                active && 'bg-gray-100',
                theme === option.key && 'bg-primary/10 text-primary'
              )}
            >
              <span className="flex-shrink-0">{option.icon}</span>
              <span>{option.label}</span>
            </div>
          )}
        </DropdownItem>
      ))}
    </Dropdown>
  );
};

export default ThemeButtonSwitcher;
