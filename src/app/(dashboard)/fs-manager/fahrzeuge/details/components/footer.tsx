'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import VehicleContainerView from '../../create-edit/components/container';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { Skeleton } from '@/components/ui/skeleton';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

export default function Footer(props: {
  onClose?: VoidFunction;
  vehicle?: TVehicle;
  isLoading?: boolean;
}) {
  const router = useRouter();
  const { t } = useCommonTranslation();
  const { openModal, closeModal } = useStackedModal();

  // RBAC permissions for vehicles
  const { canUpdate } = useEntityPermissions('vehicles');

  const handleEdit = () => {
    if (!props.vehicle) return;
    openModal(
      <VehicleContainerView vehicle={props.vehicle} onClose={closeModal} />,
      {
        className: 'max-w-[1710px]',
      }
    );
  };

  return (
    <div className="flex items-center justify-end border-t border-gray-200 py-3 text-sm">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() =>
            props.onClose
              ? props.onClose()
              : router.push(routes.fsManager.fahrzeuge.index)
          }
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.isLoading ? (
          <Skeleton className="h-10 w-[110px] rounded-md" />
        ) : (
          props.vehicle &&
          canUpdate && (
            <Button variant="flat" onClick={handleEdit}>
              {t('edit')}
            </Button>
          )
        )}
      </div>
    </div>
  );
}
