'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useParams } from 'next/navigation';
import { useSafeBack } from '@/hooks/use-safe-back';
import { TStudent } from 'store/fs-manager/types';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import CreateStudentFormView from '../../create-edit/components/container';

export default function Footer(props: {
  student?: TStudent;
  onClose?: VoidFunction;
}) {
  const param = useParams();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useCustomModal();

  const handleUpdate = () => {
    openModal({
      view: (
        <CreateStudentFormView student={props.student} onClose={closeModal} />
      ),
      size: '5xl',
      className: 'max-w-[1710px]',
      isDismissible: false,
    });
  };

  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0">
      <div className="flex items-center gap-3 @lg:mt-0">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          Schließen
        </Button>

        <Button
          variant="flat"
          onClick={() =>
            props.student
              ? handleUpdate()
              : router.push(routes.fsManager.fahrschueler.update(param.id[0]))
          }
        >
          Bearbeiten
        </Button>
      </div>
    </div>
  );
}
