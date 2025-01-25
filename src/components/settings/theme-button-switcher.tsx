import React from 'react';
import { MdOutlineLightMode } from 'react-icons/md';
import cn from '@/utils/class-names';
import { updateThemeColor } from '@/utils/update-theme-color';
import { useColorPresetName } from '@/hooks/use-theme-color';
import { useTheme } from 'next-themes';
import { presetDark, presetLight } from '@/config/color-presets';
import { BsMoonStarsFill } from 'react-icons/bs';
import DropdownMenuComponent from '../ui/dropdown-menu';
import { SlSettings } from 'react-icons/sl';

const ThemeButtonSwitcher: React.FC = () => {
  // Check the initial preference
  const selectedTheme: any = localStorage.getItem('theme');

  const { theme, setTheme } = useTheme();

  const [selectedKeys, setSelectedKeys] = React.useState<
    'Hell' | 'Dunkel' | 'System'
  >(
    selectedTheme && selectedTheme === 'light'
      ? 'Hell'
      : selectedTheme === 'dark'
      ? 'Dunkel'
      : 'System'
  );

  const { colorPresetName } = useColorPresetName();

  React.useEffect(() => {
    if (theme === 'light' && colorPresetName === 'black') {
      updateThemeColor(
        presetLight.lighter,
        presetLight.light,
        presetLight.default,
        presetLight.dark
      );
    }
    if (theme === 'dark' && colorPresetName === 'black') {
      updateThemeColor(
        presetDark.lighter,
        presetDark.light,
        presetDark.default,
        presetDark.dark
      );
    }
  }, [theme, colorPresetName]);

  const iconClasses =
    'text-xl text-default-500 pointer-events-none flex-shrink-0';

  return (
    <DropdownMenuComponent
      className="min-w-[200px]"
      button={
        theme === 'dark' ? (
          <div
            aria-label="Appearance"
            className={cn(
              'relative flex h-[34px] w-[34px] items-center justify-center shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9'
            )}
          >
            <MdOutlineLightMode className="h-[22px] w-auto" />
          </div>
        ) : (
          <div
            aria-label="Appearance"
            className={cn(
              'relative flex h-[34px] w-[34px] items-center justify-center shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9'
            )}
          >
            <BsMoonStarsFill className="h-[18px] w-auto" />
          </div>
        )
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
                setSelectedKeys('Hell');
              },
            },
            {
              title: 'Dunkel',
              startContent: <BsMoonStarsFill className={cn(iconClasses)} />,
              onClick: () => {
                setTheme('dark');
                setSelectedKeys('Dunkel');
              },
            },
            {
              title: 'System',
              startContent: <SlSettings className={cn(iconClasses)} />,
              onClick: () => {
                setTheme('system');
                setSelectedKeys('System');
              },
            },
          ],
        },
      ]}
    />
  );
};

export default ThemeButtonSwitcher;
