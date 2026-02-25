'use client';

import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import SimpleBar from 'simplebar-react';
import BasicInformation from '../widgets/basic-information';
import TechnicalDetails from '../widgets/technical-details';
import AvailabilityExceptions from '../widgets/availability-exceptions';
import MaintenanceLogs from '../widgets/maintenance-logs';
import IssueReports from '../widgets/issue-reports';
import AuditTrail from '../widgets/audit-trail';
import { VehicleDetailsSkeleton } from '@/components/ui/detail-view-skeletons';

type Props = {
  vehicle?: TVehicle;
  isLoading?: boolean;
};

export default function VehicleDetailsBody({ vehicle, isLoading }: Props) {
  if (isLoading || !vehicle) {
    return <VehicleDetailsSkeleton />;
  }

  return (
    <SimpleBar className="h-full">
      <div className="space-y-5 pb-5 @container">
        <BasicInformation vehicle={vehicle} />
        <TechnicalDetails vehicle={vehicle} />
        <AvailabilityExceptions vehicleId={vehicle.id} />
        <MaintenanceLogs vehicleId={vehicle.id} />
        <IssueReports vehicleId={vehicle.id} />
        <AuditTrail vehicleId={vehicle.id} vehicleName={vehicle.name} />
      </div>
    </SimpleBar>
  );
}
