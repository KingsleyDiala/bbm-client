import Select, { SelectProps } from '../ui/select-dropdown';
import { useTranslations } from 'next-intl';

export default function BenefactorField({
  placeholder,
  ...props
}: SelectProps) {
  const t = useTranslations('common');
  const defaultPlaceholder =
    placeholder || t('forms.placeholders.selectBenefactor');

  return (
    <Select
      withChips
      multiple
      selectionMode="multiple"
      aria-labelledby="benefactor-filter"
      placeholder={defaultPlaceholder}
      className="h-9 min-w-[150px] max-w-[344px]"
      {...props}
    />
  );
}
