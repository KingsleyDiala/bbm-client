'use client';

import { useColorPresets, useApplyColorPreset } from '@/hooks/use-theme-color';
import { DEFAULT_PRESET_COLORS } from '@/config/color-presets';

/**
 * Initializes the color preset on app load.
 * This component should be placed in a root layout to ensure
 * colors are applied on initial page load.
 */
export default function ColorPresetInitializer() {
  const { colorPresets } = useColorPresets();

  // Apply the stored color preset (with fallback to defaults)
  useApplyColorPreset(colorPresets ?? DEFAULT_PRESET_COLORS);

  // This component doesn't render anything
  return null;
}
