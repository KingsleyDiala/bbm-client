import CheckboxComponent from '@/components/ui/checkbox-component';
import { useEffect, useState } from 'react';
import SelectBox from '@/components/ui/select';
import { InitialStateType, parkingSpotsData } from './filter-utils';

export default function ParkingFilter({
  state,
  applyFilter,
}: {
  state: InitialStateType;
  applyFilter: (query: string, value: any) => void;
}) {
  const [selected, setSelected] = useState('any');

  useEffect(() => {
    if (state.parking_spots) setSelected(state.parking_spots);
  }, [state.parking_spots]);

  return (
    <div className="space-y-3">
      <SelectBox
        selectClassName="w-full"
        label="Parking Spots"
        labelClassName="text-start text-sm 2xl:text-base font-semibold text-gray-900 mb-5 font-lexend"
        placeholder="No min"
        options={parkingSpotsData}
        value={selected}
        onChange={(value: string) => {
          setSelected(value);
          applyFilter('parking_spots', value);
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected) =>
          parkingSpotsData?.find((prk) => prk.value === selected)?.name ?? ''
        }
      />
      <CheckboxComponent
        label="Must Have Garages"
        checked={false}
        value={false}
        onChange={(checked: boolean) => applyFilter('garages', checked)}
      />
    </div>
  );
}
