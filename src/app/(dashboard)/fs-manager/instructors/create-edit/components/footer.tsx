'use client';

import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useFormContext } from 'react-hook-form';
import { useCommonTranslation } from '@/hooks/use-translation';

interface FooterProps {
  isLoading: boolean;
  onClose?: VoidFunction;
}

export default function InstructorCreateEditFooter(props: FooterProps) {
  const router = useRouter();
  const { t } = useCommonTranslation();
  const {
    formState: { isSubmitting, isDirty, isValid },
  } = useFormContext();
  const isDisabled = Boolean(isDirty && isValid);
  return (
    <div className="flex flex-shrink-0 items-center justify-end overflow-hidden border-t border-gray-200 pt-8 text-sm  [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="flat"
          onClick={() =>
            props.onClose
              ? props.onClose()
              : router.push(routes.fsManager.instructors.index)
          }
        >
          {t('dialogs.buttons.cancel')}
        </Button>
        <Button
          variant="solid"
          color="primary"
          isLoading={props.isLoading || isSubmitting}
          disabled={!isDisabled}
          className={cn(`w-auto`)}
          type="submit"
        >
          {t('save')}
        </Button>
      </div>
    </div>
  );
}
