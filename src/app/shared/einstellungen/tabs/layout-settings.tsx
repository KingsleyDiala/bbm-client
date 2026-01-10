'use client';

import { useTranslations } from 'next-intl';
import { RadioGroup } from '@/components/ui/radio-group';
import { Title, Text } from '@/components/ui/text';
import { useLayout } from '@/hooks/use-layout';
import { LAYOUT_OPTIONS } from '@/config/enums';
import HydrogenIcon from '@/layouts/hydrogen-icon';
import HeliumIcon from '@/layouts/helium-icon';
import LithiumIcon from '@/layouts/lithium-icon';
import BerylliumIcon from '@/layouts/beryllium-icon';
import RadioBox from '@/components/settings/radio-box';
import cn from '@/utils/class-names';

const layoutOptions = [
  {
    icon: HydrogenIcon,
    value: LAYOUT_OPTIONS.HYDROGEN,
    description: 'Classic sidebar navigation',
  },
  {
    icon: HeliumIcon,
    value: LAYOUT_OPTIONS.HELIUM,
    description: 'Compact top navigation',
  },
  {
    icon: LithiumIcon,
    value: LAYOUT_OPTIONS.LITHIUM,
    description: 'Minimal header layout',
  },
  {
    icon: BerylliumIcon,
    value: LAYOUT_OPTIONS.BERYLLIUM,
    description: 'Dual sidebar navigation',
  },
];

export default function LayoutSettings() {
  const t = useTranslations('common.settings');
  const { layout, setLayout } = useLayout();

  return (
    <div>
      <Title as="h6" className="mb-1 text-base font-semibold text-gray-900">
        {t('layout.title')}
      </Title>
      <Text className="mb-6 text-sm text-gray-500">
        {t('layout.description')}
      </Text>
      <RadioGroup
        value={layout}
        setValue={(selectedLayout: any) => setLayout(selectedLayout)}
        className="grid grid-cols-2 gap-6 md:grid-cols-4"
        color="primary"
      >
        {layoutOptions.map((item) => (
          <RadioBox
            key={item.value}
            value={item.value}
            className={cn(
              'flex h-auto flex-col items-center justify-center gap-3 rounded-xl border-2 p-4 transition-all',
              layout === item.value
                ? 'border-primary bg-primary/5'
                : 'border-gray-200 hover:border-primary'
            )}
          >
            <span
              className={cn(
                'inline-flex rounded-lg p-2',
                layout === item.value ? 'bg-primary/10' : 'bg-gray-50'
              )}
            >
              <item.icon
                aria-label={item.value}
                className={cn(
                  'h-[80px] w-full',
                  layout === item.value ? 'text-primary' : 'text-gray-400'
                )}
              />
            </span>
            <span
              className={cn(
                'text-sm font-medium capitalize',
                layout === item.value ? 'text-primary' : 'text-gray-700'
              )}
            >
              {item.value}
            </span>
          </RadioBox>
        ))}
      </RadioGroup>
    </div>
  );
}
