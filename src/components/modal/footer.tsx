'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import cn from '@/utils/class-names';
import { useCommonTranslation } from '@/hooks/use-translation';

interface FooterProps {
  // Array of button elements to be rendered in the footer
  extraButtons?: React.ReactNode[];
  isLoading?: boolean;
  isDisabled?: boolean;
  actionBtnLabel?: string;
  cancelBtnLabel?: string;
  onClose?: VoidFunction;
}

const ModalFooter: React.FC<FooterProps> = ({
  extraButtons,
  isLoading,
  isDisabled,
  ...props
}) => {
  const router = useRouter();
  const { t } = useCommonTranslation();

  return (
    <div className="flex h-[60px] flex-shrink-0 items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="mt-4 flex items-center gap-3 @lg:mt-0">
        <Button
          className="w-auto"
          variant="flat"
          onClick={() => (props.onClose ? props.onClose() : router.back())}
        >
          {props.cancelBtnLabel || t('dialogs.buttons.cancel')}
        </Button>
        <Button
          className={cn(`w-auto`)}
          color="primary"
          isLoading={isLoading}
          disabled={isDisabled}
          type="submit"
        >
          {props.actionBtnLabel || t('dialogs.buttons.save')}
        </Button>

        {/* Render extra buttons if needed */}
        {extraButtons &&
          extraButtons.map((button, index) => (
            <React.Fragment key={index}>{button}</React.Fragment>
          ))}
      </div>
    </div>
  );
};

export default ModalFooter;
