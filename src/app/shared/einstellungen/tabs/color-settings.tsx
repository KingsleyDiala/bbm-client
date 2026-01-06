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
  const COLOR_PRESETS = usePresets();
  const { colorPresets, setColorPresets } = useColorPresets();
  const { colorPresetName, setColorPresetName } = useColorPresetName();

  // Apply color preset when it changes (with fallback to defaults)
  useApplyColorPreset(colorPresets ?? DEFAULT_PRESET_COLORS);

  return (
    <div>
      <Title as="h6" className="mb-1 text-base font-semibold text-gray-900">
        {t('colors.title')}
      </Title>
      <Text className="mb-6 text-sm text-gray-500">
        {t('colors.description')}
      </Text>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {COLOR_PRESETS.map((preset) => (
          <div
            key={preset?.name}
            className="flex flex-col items-center justify-center gap-2"
          >
            <button
              title={preset?.name}
              onClick={() => {
                setColorPresets(preset?.colors);
                setColorPresetName(preset?.name.toLowerCase());
              }}
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-200 focus-visible:outline-none',
                colorPresetName?.toLowerCase() === preset?.name?.toLowerCase()
                  ? 'border-gray-900 ring-2 ring-gray-200 ring-offset-2'
                  : 'border-transparent hover:scale-110'
              )}
              style={{ backgroundColor: preset.colors.default }}
            >
              <PiCheckBold
                className={cn(
                  'h-6 w-6 text-gray-0 transition-opacity',
                  colorPresetName?.toLowerCase() === preset?.name?.toLowerCase()
                    ? 'opacity-100'
                    : 'opacity-0'
                )}
              />
            </button>
            <span
              className={cn(
                'text-xs font-medium',
                colorPresetName?.toLowerCase() === preset?.name?.toLowerCase()
                  ? 'font-semibold text-gray-900'
                  : 'text-gray-600'
              )}
            >
              {preset.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
