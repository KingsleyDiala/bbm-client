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

const CreateStudentFormView = dynamic(
  () => import('../../create-edit/components/container'),
  { ssr: false }
);

export default function Footer(props: {
  student?: TStudent;
  onClose?: VoidFunction;
}) {
  const param = useParams();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useStackedModal();
  const { t } = useCommonTranslation();

  const handleUpdate = () => {
    openModal(
      <CreateStudentFormView student={props.student} onClose={closeModal} />,
      {
        className: 'max-w-[1710px]',
      }
    );
  };

  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm">
      <div className="mt-3 flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.student && (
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
        )}
      </div>
    </div>
  );
}
