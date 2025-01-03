import React from 'react';
import { MdOutlineLightMode } from 'react-icons/md';
import { ActionIcon } from '@/components/ui/action-icon';
import cn from '@/utils/class-names';
import { updateThemeColor } from '@/utils/update-theme-color';
import { useColorPresetName } from '@/hooks/use-theme-color';
import { useTheme } from 'next-themes';
import { presetDark, presetLight } from '@/config/color-presets';
import { BsMoonStarsFill } from 'react-icons/bs';

const ThemeButtonSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();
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
  return (
    <>
      {theme === 'dark' ? (
        <ActionIcon
          aria-label="Appearance"
          variant="text"
          className={cn(
            'relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9'
          )}
          onClick={() => setTheme('light')}
        >
          <MdOutlineLightMode className="h-[22px] w-auto" />
        </ActionIcon>
      ) : (
        <ActionIcon
          aria-label="Appearance"
          variant="text"
          className={cn(
            'relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9'
          )}
          onClick={() => setTheme('dark')}
        >
          <BsMoonStarsFill className="h-[18px] w-auto" />
        </ActionIcon>
      )}
    </>
  );
};

export default ThemeButtonSwitcher;
