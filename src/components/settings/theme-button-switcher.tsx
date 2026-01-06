'use client';

import React, { useEffect, useState } from 'react';
import { MdOutlineLightMode } from 'react-icons/md';
import cn from '@/utils/class-names';
import { useTheme } from 'next-themes';
import { BsMoonStarsFill } from 'react-icons/bs';
import DropdownMenuComponent from '../ui/dropdown-menu';
import { SlSettings } from 'react-icons/sl';

type ThemeKey = 'Hell' | 'Dunkel' | 'System';

const ThemeButtonSwitcher: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<ThemeKey>('System');

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync selectedKeys with actual theme
  useEffect(() => {
    if (theme === 'light') {
      setSelectedKeys('Hell');
    } else if (theme === 'dark') {
      setSelectedKeys('Dunkel');
    } else {
      setSelectedKeys('System');
    }
  }, [theme]);

  const iconClasses =
    'text-xl text-default-500 pointer-events-none flex-shrink-0';

  // Show placeholder until mounted to avoid hydration mismatch
  if (!mounted) {
    return (
      <div
        aria-label="Appearance"
        className={cn(
          'relative flex h-[34px] w-[34px] items-center justify-center rounded-full shadow backdrop-blur-md md:h-9 md:w-9'
        )}
      >
        <MdOutlineLightMode className="h-[22px] w-auto text-gray-400" />
      </div>
    );
  }

  // Show sun icon for dark mode (to switch to light), moon icon for light mode (to switch to dark)
  const isDark = resolvedTheme === 'dark';

  return (
    <DropdownMenuComponent
      className="min-w-[200px]"
      button={
        <div
          aria-label="Appearance"
          className={cn(
            'relative flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full shadow backdrop-blur-md transition-colors hover:bg-gray-100 md:h-9 md:w-9'
          )}
        >
          {isDark ? (
            <MdOutlineLightMode className="h-[22px] w-auto" />
          ) : (
            <BsMoonStarsFill className="h-[18px] w-auto" />
          )}
        </div>
      }
      selectedKeys={[selectedKeys]}
      selectionMode="single"
      section={[
        {
          dropdownItems: [
            {
              title: 'Hell',
              startContent: (
                <MdOutlineLightMode className="pointer-events-none h-5 w-5 flex-shrink-0" />
              ),
              onClick: () => {
                setTheme('light');
              },
            },
            {
              title: 'Dunkel',
              startContent: <BsMoonStarsFill className={cn(iconClasses, 'h-5 w-5')} />,
              onClick: () => {
                setTheme('dark');
              },
            },
            {
              title: 'System',
              startContent: <SlSettings className={cn(iconClasses, 'h-5 w-5')} />,
              onClick: () => {
                setTheme('system');
              },
            },
          ],
        },
      ]}
    />
  );
};

export default ThemeButtonSwitcher;
