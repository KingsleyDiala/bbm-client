'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useParams } from 'next/navigation';
import { useSafeBack } from '@/hooks/use-safe-back';
import { TStudent } from 'store/fs-manager/types';
import dynamic from 'next/dynamic';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Skeleton } from '@/components/ui/skeleton';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

const StudentEditForm = dynamic(() => import('../../edit'), { ssr: false });

export default function Footer(props: {
  student?: TStudent;
  onClose?: VoidFunction;
  isLoading?: boolean;
}) {
  const param = useParams();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useStackedModal();
  const { t } = useCommonTranslation();

  // RBAC permissions for students
  const { canUpdate } = useEntityPermissions('students');

  const handleUpdate = () => {
    if (!props.student) return;
    openModal(
      <StudentEditForm
        student={props.student}
        onSuccess={closeModal}
        onCancel={closeModal}
      />,
      {
        className: 'max-w-[1710px]',
      }
    );
  };

  return (
    <div className="flex pt-3 items-center justify-end overflow-hidden border-t border-gray-200 text-sm">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.isLoading ? (
          <Skeleton className="h-10 w-[110px] rounded-md" />
        ) : (
          props.student &&
          canUpdate && (
            <Button
              variant="flat"
              onClick={() =>
                props.student
                  ? handleUpdate()
                  : router.push(routes.fsManager.fahrschueler.update(param.id[0]))
              }
            >
              {t('edit')}
            </Button>
          )
        )}
      </div>
    </div>
  );
}
