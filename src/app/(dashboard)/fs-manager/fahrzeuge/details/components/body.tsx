'use client';

import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import SimpleBar from 'simplebar-react';
import BasicInformation from '../widgets/basic-information';
import TechnicalDetails from '../widgets/technical-details';
import { VehicleDetailsSkeleton } from '@/components/ui/detail-view-skeletons';

type Props = {
  vehicle?: TVehicle;
  isLoading?: boolean;
};

export default function VehicleDetailsBody({ vehicle, isLoading }: Props) {
  if (isLoading || !vehicle) {
    return (
      <SimpleBar className="h-full">
        <VehicleDetailsSkeleton />
      </SimpleBar>
    );
  }

  return (
    <SimpleBar className="h-full">
      <div className="space-y-5 pb-5 @container">
        <BasicInformation vehicle={vehicle} />
        <TechnicalDetails vehicle={vehicle} />
      </div>
    </SimpleBar>
  );
}
