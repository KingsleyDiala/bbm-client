import React from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import cn from '@/utils/class-names';

interface FooterProps {
  // Array of button elements to be rendered in the footer
  extraButtons?: React.ReactNode[];
  isLoading?: boolean;
  isDisabled?: boolean;
  actionBtnLabel?: string;
  cancelBtnLabel?: string;
}

const ModalFooter: React.FC<FooterProps> = ({
  extraButtons,
  isLoading,
  isDisabled,
  ...props
}) => {
  const router = useRouter();
  return (
    <div className="flex h-[50px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button className="w-auto" variant="flat" onClick={() => router.back()}>
          {props.cancelBtnLabel ? props.cancelBtnLabel : 'Abbrechen'}
        </Button>
        <Button
          className={cn(
            `w-auto ${
              !isDisabled
                ? 'bg-primary-lighter dark:bg-primary-light'
                : 'bg-primary'
            } ${isDisabled && 'hover:bg-primary-dark'} dark:text-gray-1000`
          )}
          isLoading={isLoading}
          disabled={!isDisabled}
          type="submit"
        >
          {props.actionBtnLabel ? props.actionBtnLabel : 'Speichern'}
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
