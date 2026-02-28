'use client';

import { CALENDAR_SELECTED_VEHICLE } from '@/config/constants';
import React from 'react';
import { useTranslations } from 'next-intl';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import UserSelectorComponent from '../../../../../components/ui/user-selector-component';
import useVehicleStore from 'store/fs-manager/vehicle-store';

interface VehicleSelectorProps {}

/**
 * Vehicle selector for the calendar.
 * Data is populated from the store by SelectorComponent using form-dependencies.
 */
const VehicleSelector: React.FC<VehicleSelectorProps> = () => {
  const t = useTranslations('common.calendar.selector');
  const store = useVehicleStore();
  const [selectedVehicle, setSelectedVehicle] = useLocalStorage<string | ''>(
    CALENDAR_SELECTED_VEHICLE,
    undefined
  );

  // Data is already in store from SelectorComponent
  // No API call needed here anymore

  const vehicleOptions = store.vehicles.map((vehicle) => ({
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
        placeholder={t('selectVehicle')}
        emptyContent={t('noVehicles')}
        onChange={(value) => handleSelectionChange(value as string)}
        defaultSelectedKey={selectedVehicle}
        options={vehicleOptions}
        value={selectedVehicle}
      />
    </div>
  );
};

export default VehicleSelector;
