import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import VehicleTable from './tables/vehicle-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { useMedia } from '@/hooks/use-media';

type VehicleData = {
  id: string;
  name: string;
  license_plate: string;
  transmission: string;
  classes: string[];
  status: string;
}[];

interface IVehicles {
  vehicles: TVehicle[];
}

const Vehicles: React.FC<IVehicles> = ({ vehicles }) => {
  const store = useVehicleStore();
  const isMedium = useMedia('(max-width: 1200px)', false);

  // Fetch vehicles
  useQuery('vehicles', vehicleApi.getAll, {
    onSuccess: (data) => {
      store.setVehicles(data.data);
    },
    onError: () => {
      toast.error('Fehler beim Abrufen von Daten.');
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  const instructorVehicles = store.vehicles.filter((vehicle) =>
    vehicles.some((x) => x.id === vehicle.id)
  );

  const vehiclesData: VehicleData = instructorVehicles.map((vehicle) => {
    return {
      id: vehicle.id,
      name: vehicle.name,
      license_plate: vehicle.license_plate,
      transmission: vehicle.transmission,
      classes: vehicle.classes.map((x) => x.name),
      status: vehicle.status,
    };
  });

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Fahrzeuge</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'vehicle-table'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 450 }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="rounded-lg px-5 py-5 text-sm text-gray-500 "
                    static
                  >
                    <VehicleTable
                      variant="classic"
                      title="Fahrzeuge"
                      data={vehiclesData}
                      // @ts-ignore
                      getColumns={getColumns}
                      scroll={{ x: isMedium ? 1000 : 0, y: 360 }}
                    />
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Vehicles;
