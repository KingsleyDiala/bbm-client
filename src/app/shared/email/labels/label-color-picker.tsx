'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { LABEL_COLORS } from '../types';
import { LabelDot } from './label-dot';
import { PiCheck } from 'react-icons/pi';

export interface LabelColorPickerProps {
  /** Currently selected color */
  value?: string;
  /** Callback when color is selected */
  onChange: (color: string) => void;
  /** Additional class names */
  className?: string;
  /** Whether to show color names */
  showLabels?: boolean;
}

/**
 * LabelColorPicker - A grid of preset colors for selecting label colors
 *
 * @example
 * <LabelColorPicker
 *   value={selectedColor}
 *   onChange={(color) => setSelectedColor(color)}
 * />
 */
export function LabelColorPicker({
  value,
  onChange,
  className,
  showLabels = false,
}: LabelColorPickerProps) {
  const t = useTranslations('email');

  // Build colors with translated names
  const colors = useMemo(
    () =>
      LABEL_COLORS.map((color) => ({
        ...color,
        label: t(`labels.colors.${color.name}`),
      })),
    [t]
  );

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap gap-2">
        {colors.map((color) => (
          <motion.button
            key={color.value}
            type="button"
            onClick={() => onChange(color.value)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              'relative flex h-8 w-8 items-center justify-center rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              color.value,
              value === color.value && 'ring-2 ring-primary ring-offset-2'
            )}
            title={color.label}
            aria-label={color.label}
            aria-pressed={value === color.value}
          >
            {value === color.value && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="text-gray-0"
              >
                <PiCheck className="h-4 w-4" />
              </motion.span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Optional color labels */}
      {showLabels && value && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <LabelDot color={value} size="sm" />
          <span>
            {colors.find((c) => c.value === value)?.label || t('labels.colors.gray')}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Compact version of the color picker for inline use
 */
export function LabelColorPickerCompact({
  value,
  onChange,
  className,
}: Omit<LabelColorPickerProps, 'showLabels'>) {
  const t = useTranslations('email');

  const colors = useMemo(
    () =>
      LABEL_COLORS.map((color) => ({
        ...color,
        label: t(`labels.colors.${color.name}`),
      })),
    [t]
  );

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {colors.map((color) => (
        <button
          key={color.value}
          type="button"
          onClick={() => onChange(color.value)}
          className={cn(
            'h-6 w-6 rounded-full transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1',
            color.value,
            value === color.value && 'ring-2 ring-primary ring-offset-1'
          )}
          title={color.label}
          aria-label={color.label}
          aria-pressed={value === color.value}
        />
      ))}
    </div>
  );
}

export default LabelColorPicker;
