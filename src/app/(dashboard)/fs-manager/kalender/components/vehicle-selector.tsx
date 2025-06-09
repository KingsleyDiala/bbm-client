'use client';

import { CALENDAR_SELECTED_INSTRUCTOR } from '@/config/constants';
import React from 'react';
import { useQuery } from 'react-query';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import UserSelectorComponent from '../../../../../components/ui/user-selector-component';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useVehicleStore from 'store/fs-manager/vehicle-store';

interface VehicleSelectorProps {}
const VehicleSelector: React.FC<VehicleSelectorProps> = () => {
  const store = useVehicleStore();
  const [selectedVehicle, setSelectedVehicle] = useLocalStorage<string | ''>(
    CALENDAR_SELECTED_INSTRUCTOR,
    undefined
  );

  useQuery('vehicles', vehicleApi.getAll, {
    onSuccess: (data) => {
      store.setVehicles(data.data);
    },
    retry: 1,
  });

  const instructorOptions = store.vehicles.map((vehicle) => ({
    name: `${vehicle.name}`,
    id: vehicle.id,
    email: vehicle.license_plate,
    avatar: '',
    key: vehicle.id,
  }));

  const handleSelectionChange = (id: string | undefined) => {
    if (id && id !== '') {
      store.setCalendarSelected(id);
      setSelectedVehicle(id);
    } else {
      store.setCalendarSelected(undefined);
      setSelectedVehicle('');
    }
  };

  return (
    <div className="w-[400px]">
      <UserSelectorComponent
        placeholder="Fahrzeug auswählen"
        onChange={(value) => handleSelectionChange(value as string)}
        defaultSelectedKey={selectedVehicle}
        options={instructorOptions}
        value={selectedVehicle}
      />
    </div>
  );
};

export default VehicleSelector;
