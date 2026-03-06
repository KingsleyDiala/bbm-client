'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { useParams } from 'next/navigation';
import { useSafeBack } from '@/hooks/use-safe-back';
import BenefactorContainerView from '../../[[...id]]/create-edit/components/container';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';
import { Skeleton } from '@/components/ui/skeleton';

export default function Footer(props: {
  benefactor?: TBenefactor;
  onClose?: VoidFunction;
  isLoading?: boolean;
}) {
  const { t } = useCommonTranslation();
  const param = useParams();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useStackedModal();

  const handleUpdate = (benefactor: TBenefactor) => {
    openModal(
      <BenefactorContainerView
        benefactor={benefactor}
        onClose={closeModal}
      />,
      {
        className: 'max-w-[1000px]',
      }
    );
  };

  return (
    <div className="flex items-center justify-end overflow-hidden border-t border-gray-200 pt-3 text-sm">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          {t('close')}
        </Button>

        {props.isLoading ? (
          <Skeleton className="h-10 w-[110px] rounded-md" />
        ) : (
          props.benefactor && (
            <Button
              variant="flat"
              onClick={() =>
                props.benefactor
                  ? handleUpdate(props.benefactor)
                  : router.push(routes.fsManager.students.update(param.id[0]))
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
