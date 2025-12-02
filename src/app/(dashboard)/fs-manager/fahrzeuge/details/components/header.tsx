import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { Skeleton } from '@/components/ui/skeleton';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { Button } from 'rizzui';
import { GrUpdate } from 'react-icons/gr';
import { useTranslations } from 'next-intl';

const VehicleDetailHeader = (props: {
  vehicle?: TVehicle;
  isLoading?: boolean;
  refresh?: () => void;
}) => {
  const tForms = useTranslations('forms');
  const param = useParams();
  const store = useVehicleStore();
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

  if (props.isLoading) {
    return (
      <div className="flex h-[70px] items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[70px] items-center justify-between">
      <div className="hidden flex-col justify-center gap-1 sm:visible sm:flex">
        <h1>{vehicle?.name}</h1>
        <p>{vehicle?.license_plate}</p>
      </div>
      <div className="flex gap-3">
        <Button
          onClick={props.refresh}
          isLoading={props.isLoading}
          title={tForms('buttons.refresh')}
          variant="flat"
        >
          <GrUpdate size={15} />
        </Button>
      </div>
    </div>
  );
};

export default VehicleDetailHeader;
