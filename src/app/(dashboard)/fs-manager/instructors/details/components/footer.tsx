'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import ModalButton from '@/app/shared/modal-button';
import CreateUpdateInstructorView from '../../create-edit/components/container';
import { TInstructor } from 'store/fs-manager/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useCommonTranslation } from '@/hooks/use-translation';
import { PERMISSIONS } from '@/data/api/helper/auth';

export default function Footer(props: {
  onClose?: VoidFunction;
  instructor?: TInstructor;
  isLoading?: boolean;
}) {
  const router = useRouter();
  const { t } = useCommonTranslation();

  return (
    <div className="flex items-center justify-end overflow-hidden border-t border-gray-200 pt-3 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3">
        <Button
          variant="flat"
          onClick={() =>
            props.onClose
              ? props.onClose()
              : router.push(routes.fsManager.instructors.index)
          }
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.isLoading ? (
          <Skeleton className="h-10 w-[110px] rounded-md" />
        ) : (
          /* RBAC: Edit button requires UPDATE_INSTRUCTORS permission */
          <ModalButton
            title={t('edit')}
            label={t('edit')}
            customSize="1710px"
            icon={<></>}
            noPadding={false}
            permission={PERMISSIONS.UPDATE_INSTRUCTORS}
            view={
              <CreateUpdateInstructorView
                instructor={props.instructor as any}
                onClose={props.onClose}
                className="max-w-[1710px]"
              />
            }
            className="w-[90%]"
          />
        )}
      </div>
    </div>
  );
}
