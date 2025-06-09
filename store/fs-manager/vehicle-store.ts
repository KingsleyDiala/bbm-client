import { create } from 'zustand';
import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { CALENDAR_SELECTED_VEHICLE } from '@/config/constants';

export interface VehicleStateType {
  vehicles: TVehicle[];
  isVehicleLoading: boolean;
  vehicleError: string | null;
  setVehicleError: (error: string | null) => void;
  setIsVehicleLoading: (isLoading: boolean) => void;
  setVehicles: (vehicles: TVehicle[]) => void;
  addVehicle: (vehicle: TVehicle) => void;
  removeVehicle: (id: string) => void;
  updateVehicle: (vehicle: TVehicle) => void;
  getVehicle: (id: string) => TVehicle | undefined | null;
  calendarSelected: string | undefined;
  setCalendarSelected: (id: string | undefined) => void;
}

const useVehicleStore = create<VehicleStateType>((set) => ({
  vehicles: [],
  isVehicleLoading: false,
  vehicleError: null,
  setVehicleError: (error) => set({ vehicleError: error }),
  setIsVehicleLoading: (isLoading) => set({ isVehicleLoading: isLoading }),
  setVehicles: (vehicles) => set({ vehicles }),
  addVehicle: (vehicle) =>
    set((state) => ({ vehicles: [...state.vehicles, vehicle] })),
  removeVehicle: (id) =>
    set((state) => ({
      vehicles: state.vehicles.filter((s) => s.id !== id),
    })),
  updateVehicle: (vehicle) =>
    set((state) => ({
      vehicles: state.vehicles.map((s) => (s.id === vehicle.id ? vehicle : s)),
    })),
  getVehicle: (id) => {
    const state: VehicleStateType = useVehicleStore.getState();
    return state.vehicles.find((s) => s.id === id);
  },
  calendarSelected: localStorage.getItem(CALENDAR_SELECTED_VEHICLE)
    ? (JSON.parse(
        localStorage.getItem(CALENDAR_SELECTED_VEHICLE) as string
      ) as string)
    : undefined,
  setCalendarSelected: (id) => {
    set({ calendarSelected: id });
  },
}));

export default useVehicleStore;
