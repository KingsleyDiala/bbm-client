import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import {
  PiPlusBold,
  PiCalendarXBold,
  PiWarningBold,
} from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { DetailViewHeaderSkeleton } from '@/components/ui/detail-view-skeletons';
import ButtonGroupComponent from '@/components/ui/button-group';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';
import { MaintenanceLogFormModal } from '../widgets/maintenance-logs';
import { AddExceptionModal } from '../widgets/availability-exceptions';
import { ReportIssueModal } from '../widgets/issue-reports';

const VehicleDetailHeader = (props: {
  vehicle?: TVehicle;
  isLoading?: boolean;
  refresh?: () => void;
}) => {
  const tForms = useTranslations('forms');
  const { t } = useCommonTranslation();
  const param = useParams();
  const store = useVehicleStore();
  const { openModal } = useStackedModal();
  const [id, setId] = useState('');

  useEffect(() => {
    // Check that id is not undefined
    if (param['id']) {
      setId(param['id'][0] as string);
    }
  }, [param]);

  const vehicle = props.vehicle
    ? props.vehicle
    : store?.vehicles?.find((vehicle) => vehicle.id === id);

  if (props.isLoading || !vehicle) {
    return <DetailViewHeaderSkeleton />;
  }

  const handleAddMaintenance = () => {
    openModal(<MaintenanceLogFormModal vehicleId={vehicle.id} />, {
      size: 'lg',
    });
  };

  const handleBlockPeriod = () => {
    openModal(<AddExceptionModal vehicleId={vehicle.id} />, {
      size: 'md',
    });
  };

  const handleReportIssue = () => {
    openModal(<ReportIssueModal vehicleId={vehicle.id} />, {
      size: 'md',
    });
  };

  return (
    <div className="flex items-center justify-between pb-3">
      <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
        <h1>{vehicle?.name}</h1>
        <p>{vehicle?.license_plate}</p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={props.refresh}
          isLoading={props.isLoading}
          title={tForms('buttons.refresh')}
          variant="flat"
        >
          <GrUpdate size={15} />
        </Button>
        <ButtonGroupComponent
          menuClassName="max-w-[400px]"
          mainButton={{
            onClick: handleAddMaintenance,
            label: t('vehicleDetails.addMaintenanceLog'),
            startContent: <PiPlusBold />,
          }}
          dropdownButtons={[
            {
              onClick: handleBlockPeriod,
              label: t('vehicleDetails.addException'),
              description: t('vehicleDetails.addExceptionDescription' as any),
              startContent: <PiCalendarXBold size={30} />,
            },
            {
              onClick: handleReportIssue,
              label: t('vehicleDetails.reportIssue'),
              description: t('vehicleDetails.reportIssueDescription' as any),
              color: 'danger',
              startContent: <PiWarningBold size={30} />,
            },
          ]}
        />
      </div>
    </div>
  );
};

export default VehicleDetailHeader;
