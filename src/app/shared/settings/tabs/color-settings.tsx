'use client';

import { useTranslations } from 'next-intl';
import { PiCheckBold } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { usePresets, DEFAULT_PRESET_COLORS } from '@/config/color-presets';
import {
  useColorPresetName,
  useColorPresets,
  useApplyColorPreset,
} from '@/hooks/use-theme-color';

export default function ColorSettings() {
  const t = useTranslations('common.settings');
  const tColors = useTranslations('common.settings.colors.presets');
  const COLOR_PRESETS = usePresets();
  const { colorPresets, setColorPresets } = useColorPresets();
  const { colorPresetName, setColorPresetName } = useColorPresetName();

  // Apply color preset when it changes (with fallback to defaults)
  useApplyColorPreset(colorPresets ?? DEFAULT_PRESET_COLORS);

  // Get translated color name with fallback to English name
  const getColorName = (preset: (typeof COLOR_PRESETS)[number]) => {
    try {
      return tColors(preset.translationKey);
    } catch {
      return preset.name;
    }
  };

  return (
    <div>
      <Title as="h6" className="mb-1 text-base font-semibold text-gray-900">
        {t('colors.title')}
      </Title>
      <Text className="mb-6 text-sm text-gray-500">
        {t('colors.description')}
      </Text>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {COLOR_PRESETS.map((preset) => {
          const colorName = getColorName(preset);
          const isSelected =
            colorPresetName?.toLowerCase() === preset?.name?.toLowerCase();

          return (
            <div
              key={preset?.name}
              className="flex flex-col items-center justify-center gap-2"
            >
              <button
                title={colorName}
                onClick={() => {
                  setColorPresets(preset?.colors);
                  setColorPresetName(preset?.name.toLowerCase());
                }}
                className={cn(
                  'flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-200 focus-visible:outline-none',
                  isSelected
                    ? 'border-gray-900 ring-2 ring-gray-200 ring-offset-2'
                    : 'border-transparent hover:scale-110'
                )}
                style={{ backgroundColor: preset.colors.default }}
              >
                <PiCheckBold
                  className={cn(
                    'h-6 w-6 text-gray-0 transition-opacity',
                    isSelected ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </button>
              <span
                className={cn(
                  'text-xs font-medium',
                  isSelected ? 'font-semibold text-gray-900' : 'text-gray-600'
                )}
              >
                {colorName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
