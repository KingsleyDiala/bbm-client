'use client';

import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useFormContext } from 'react-hook-form';
import { useSafeBack } from '@/hooks/use-safe-back';

interface FooterProps {
  isLoading: boolean;
  onClose?: VoidFunction;
}

export default function StudentCreateFooter({
  isLoading,
  ...props
}: FooterProps) {
  const safeBack = useSafeBack();

  const {
    formState: { isSubmitting, isDirty, isValid },
  } = useFormContext();
  const isDisabled = Boolean(isDirty && isValid);
  return (
    <div className="flex items-center justify-end overflow-hidden border-t border-gray-200 pt-8 text-sm  [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="flat"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          Abbrechen
        </Button>
        <Button
          className={cn(
            `w-auto ${
              !isDisabled
                ? 'bg-primary-lighter dark:bg-primary-light'
                : 'bg-primary'
            } ${isDisabled && 'hover:bg-primary-dark'} dark:text-gray-1000`
          )}
          isLoading={isSubmitting || isLoading}
          disabled={!isDisabled}
          type="submit"
        >
          Speichern
        </Button>
      </div>
    </div>
  );
}
