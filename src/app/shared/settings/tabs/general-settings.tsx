'use client';

import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { PiAlignLeft, PiAlignRight, PiSunBold, PiMoonBold, PiDesktopBold } from 'react-icons/pi';
import { RadioGroup } from '@/components/ui/radio-group';
import { Title, Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { useDirection } from '@/hooks/use-direction';
import { siteConfig } from '@/config/site.config';
import RadioBox from '@/components/settings/radio-box';

const themeOptions = [
  { value: 'light', icon: PiSunBold },
  { value: 'dark', icon: PiMoonBold },
  { value: 'system', icon: PiDesktopBold },
];

const directionOptions = ['ltr', 'rtl'] as const;

export default function GeneralSettings() {
  const t = useTranslations('common.settings');
  const { theme, setTheme } = useTheme();
  const { direction, setDirection } = useDirection();

  return (
    <div className="space-y-10">
      {/* Theme Section */}
      <div>
        <Title as="h6" className="mb-1 text-base font-semibold text-gray-900">
          {t('theme.title')}
        </Title>
        <Text className="mb-4 text-sm text-gray-500">
          {t('theme.description')}
        </Text>
        <RadioGroup
          value={theme ?? siteConfig.mode}
          setValue={(selectedTheme: any) => setTheme(selectedTheme)}
          className="grid grid-cols-3 gap-4 sm:max-w-md"
          color="primary"
        >
          {themeOptions.map((item) => (
            <RadioBox
              key={item.value}
              value={item.value}
              className={cn(
                'flex h-auto flex-col items-center justify-center gap-3 rounded-xl border-2 p-4 transition-all',
                theme === item.value
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-primary'
              )}
            >
              <span
                className={cn(
                  'flex h-14 w-14 items-center justify-center rounded-full',
                  theme === item.value
                    ? 'bg-primary'
                    : 'bg-gray-100'
                )}
              >
                <item.icon
                  className={cn(
                    'h-6 w-6',
                    theme === item.value ? 'text-gray-0' : 'text-gray-500'
                  )}
                />
              </span>
              <span
                className={cn(
                  'text-sm font-medium capitalize',
                  theme === item.value ? 'text-primary' : 'text-gray-600'
                )}
              >
                {t(`theme.${item.value}`)}
              </span>
            </RadioBox>
          ))}
        </RadioGroup>
      </div>

      {/* Direction Section */}
      <div>
        <Title as="h6" className="mb-1 text-base font-semibold text-gray-900">
          {t('direction.title')}
        </Title>
        <Text className="mb-4 text-sm text-gray-500">
          {t('direction.description')}
        </Text>
        <RadioGroup
          value={direction ?? 'ltr'}
          setValue={(selectedDirection: any) => setDirection(selectedDirection)}
          className="grid grid-cols-2 gap-4 sm:max-w-md"
          color="primary"
        >
          {directionOptions.map((item) => (
            <RadioBox
              key={item}
              value={item}
              className={cn(
                'flex h-auto items-center justify-center gap-3 rounded-xl border-2 p-4 transition-all',
                direction === item
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-primary'
              )}
            >
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg',
                  direction === item
                    ? 'bg-primary'
                    : 'bg-gray-100'
                )}
              >
                {item === 'ltr' ? (
                  <PiAlignLeft
                    className={cn(
                      'h-5 w-5',
                      direction === item ? 'text-gray-0' : 'text-gray-500'
                    )}
                  />
                ) : (
                  <PiAlignRight
                    className={cn(
                      'h-5 w-5',
                      direction === item ? 'text-gray-0' : 'text-gray-500'
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  'text-sm font-medium uppercase',
                  direction === item ? 'text-primary' : 'text-gray-600'
                )}
              >
                {t(`direction.${item}`)}
              </span>
            </RadioBox>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
}
