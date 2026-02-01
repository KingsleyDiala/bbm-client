import React from 'react';
import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import VehicleRegistrationForm from '../../register';

interface IContainer {
  vehicle?: TVehicle;
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
  category?: string;
  avatar?: string;
  email?: string;
};

// Helper functions exported for backwards compatibility
export const getVehicleStatusOptions = (t: any) => [
  { name: t('vehicleStatuses.active'), value: 'active' },
  { name: t('vehicleStatuses.inactive'), value: 'inactive' },
  { name: t('vehicleStatuses.inMaintenance'), value: 'inMaintenance' },
  { name: t('vehicleStatuses.outOfService'), value: 'outOfService' },
  { name: t('vehicleStatuses.reserved'), value: 'reserved' },
  {
    name: t('vehicleStatuses.waitingForApproval'),
    value: 'waitingForApproval',
  },
  {
    name: t('vehicleStatuses.pendingMaintenance'),
    value: 'pendingMaintenance',
  },
  { name: t('vehicleStatuses.damaged'), value: 'damaged' },
  { name: t('vehicleStatuses.archived'), value: 'archived' },
];

export const getTransmissionOptions = (t: any) => [
  { name: t('vehicleTransmissions.manual'), value: 'manual' },
  { name: t('vehicleTransmissions.automatic'), value: 'automatic' },
];

export const getFuelTypeOptions = (t: any) => [
  { name: t('vehicleOptions.fuelTypes.petrol'), value: 'petrol' },
  { name: t('vehicleOptions.fuelTypes.diesel'), value: 'diesel' },
  { name: t('vehicleOptions.fuelTypes.electric'), value: 'electric' },
  { name: t('vehicleOptions.fuelTypes.hybrid'), value: 'hybrid' },
  { name: t('vehicleOptions.fuelTypes.plugInHybrid'), value: 'plugInHybrid' },
  { name: t('vehicleOptions.fuelTypes.cng'), value: 'cng' },
  { name: t('vehicleOptions.fuelTypes.lpg'), value: 'lpg' },
  { name: t('vehicleOptions.fuelTypes.hydrogen'), value: 'hydrogen' },
];

export const getColorOptions = (t: any) => [
  { name: t('vehicleOptions.colors.black'), value: 'black' },
  { name: t('vehicleOptions.colors.white'), value: 'white' },
  { name: t('vehicleOptions.colors.silver'), value: 'silver' },
  { name: t('vehicleOptions.colors.gray'), value: 'gray' },
  { name: t('vehicleOptions.colors.red'), value: 'red' },
  { name: t('vehicleOptions.colors.blue'), value: 'blue' },
  { name: t('vehicleOptions.colors.green'), value: 'green' },
  { name: t('vehicleOptions.colors.yellow'), value: 'yellow' },
  { name: t('vehicleOptions.colors.orange'), value: 'orange' },
  { name: t('vehicleOptions.colors.brown'), value: 'brown' },
  { name: t('vehicleOptions.colors.beige'), value: 'beige' },
  { name: t('vehicleOptions.colors.gold'), value: 'gold' },
  { name: t('vehicleOptions.colors.purple'), value: 'purple' },
];

const VehicleContainerView: React.FC<IContainer> = ({ vehicle, onClose }) => {
  return (
    <div className="flex max-h-[85vh] min-h-[600px] flex-col">
      <VehicleRegistrationForm
        vehicle={vehicle}
        onSuccess={() => onClose?.()}
        onCancel={onClose}
      />
    </div>
  );
};

export default VehicleContainerView;
