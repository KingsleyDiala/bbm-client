'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import ModalButton from '@/app/shared/modal-button';
import CreateUpdateInstructorView from '../../create-edit/components/container';
import { TInstructor } from 'store/fs-manager/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useCommonTranslation } from '@/hooks/use-translation';

export default function Footer(props: {
  onClose?: VoidFunction;
  instructor?: TInstructor;
  isLoading?: boolean;
}) {
  const router = useRouter();
  const { t } = useCommonTranslation();

  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="flat"
          onClick={() =>
            props.onClose
              ? props.onClose()
              : router.push(routes.fsManager.fahrlehrer.index)
          }
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.isLoading ? (
          <Skeleton className="h-10 w-[110px] rounded-md" />
        ) : (
          <ModalButton
            title={t('edit')}
            label={t('edit')}
            customSize="1900px"
            icon={<></>}
            view={
              <CreateUpdateInstructorView
                instructor={props.instructor as any}
                onClose={props.onClose}
                className="max-w-[1900px]"
              />
            }
            className="w-[90%]"
          />
        )}
      </div>
    </div>
  );
}
