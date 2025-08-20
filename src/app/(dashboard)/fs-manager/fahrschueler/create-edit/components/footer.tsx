'use client';

import { Button } from '@/components/ui/button';
import { useFormContext } from 'react-hook-form';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useCommonTranslation } from '@/hooks/use-translation';

interface FooterProps {
  isLoading: boolean;
  onClose?: VoidFunction;
}

export default function StudentCreateFooter({
  isLoading,
  ...props
}: FooterProps) {
  const safeBack = useSafeBack();
  const { t } = useCommonTranslation();
  const {
    formState: { isDirty, isValid, isSubmitting },
  } = useFormContext();
  const isDisabled = Boolean(isDirty && isValid);
  return (
    <div className="flex items-center justify-end overflow-hidden border-t border-gray-200 pt-8 text-sm  [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="flat"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          {t('cancel')}
        </Button>
        <Button
          color="primary"
          isLoading={isSubmitting || isLoading}
          disabled={!isDisabled}
          type="submit"
        >
          {t('save')}
        </Button>
      </div>
    </div>
  );
}
