'use client';
import React, { useEffect, useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import dynamic from 'next/dynamic';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import { useCommonTranslation } from '@/hooks/use-translation';

// Dynamically import heavy detail subcomponents for performance
const VehicleDetailsHeader = dynamic(() => import('./components/header'), {
  ssr: false,
});
const VehicleDetailsBody = dynamic(() => import('./components/body'), {
  ssr: false,
});
const Footer = dynamic(() => import('./components/footer'), { ssr: false });

const VehicleDetailView = () => {
  const { openModal } = useStackedModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const store = useVehicleStore();

  useEffect(() => {
    const vehicle = store.getVehicle(params?.id?.[0]);
    if (
      !!vehicle &&
      (pathname as string) ===
        routes.fsManager.fahrzeuge.details(params?.id?.[0])
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, store.vehicles]);

  useEffect(() => {
    if (shouldOpenModal) {
      openModal(<VehicleView />, {
        size: '5xl',
        className: 'max-w-[1900px] dark:bg-gray-30',
        isDismissible: false,
      });
    }
  }, [shouldOpenModal]);

  return null;
};

export default VehicleDetailView;

export function VehicleView(props: {
  vehicle?: TVehicle;
  onClose?: VoidFunction;
}) {
  const { t } = useCommonTranslation();

  // Fetch the vehicle from database
  const vehicleQuery = useQuery({
    queryKey: ['vehicle', props.vehicle?.id ?? ''],
    queryFn: async () => {
      const response = await vehicleApi.getOne(props.vehicle?.id ?? '');
      return response;
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.loadVehicle');
      toast.error(errorMessage);
    },
    enabled: !!props.vehicle?.id,
  });

  const isLoading =
    vehicleQuery.isLoading ||
    vehicleQuery.isFetching ||
    vehicleQuery.isRefetching;

  return (
    <div className=" relative h-[86vh] min-h-[800px] w-[100%] px-[5px]">
      <VehicleDetailsHeader
        isLoading={isLoading}
        vehicle={vehicleQuery.data?.data}
        refresh={vehicleQuery.refetch}
      />
      <VehicleDetailsBody
        vehicle={vehicleQuery.data?.data}
        isLoading={isLoading}
      />
      <Footer
        vehicle={vehicleQuery.data?.data as TVehicle}
        onClose={props.onClose}
      />
    </div>
  );
}
