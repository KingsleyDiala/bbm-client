'use client';

import { CALENDAR_SELECTED_VEHICLE } from '@/config/constants';
import React from 'react';
import { useQuery } from 'react-query';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import UserSelectorComponent from '../../../../../components/ui/user-selector-component';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { QUERY_KEYS } from '@/config/query-config';

interface VehicleSelectorProps {}
const VehicleSelector: React.FC<VehicleSelectorProps> = () => {
  const store = useVehicleStore();
  const [selectedVehicle, setSelectedVehicle] = useLocalStorage<string | ''>(
    CALENDAR_SELECTED_VEHICLE,
    undefined
  );

  useQuery(QUERY_KEYS.VEHICLES, vehicleApi.getAll, {
    onSuccess: (data) => {
      store.setVehicles(data.data);
    },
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
