'use client';

import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import SimpleBar from 'simplebar-react';
import BasicInformation from '../widgets/basic-information';
import TechnicalDetails from '../widgets/technical-details';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

type Props = {
  vehicle?: TVehicle;
  isLoading?: boolean;
};

export default function VehicleDetailsBody({ vehicle, isLoading }: Props) {
  if (isLoading || !vehicle) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <SimpleBar className="h-[calc(100%-140px)]">
      <div className="space-y-5 @container">
        <BasicInformation vehicle={vehicle} />
        <TechnicalDetails vehicle={vehicle} />
      </div>
    </SimpleBar>
  );
}
