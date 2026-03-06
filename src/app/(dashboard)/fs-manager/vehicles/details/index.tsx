'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { useQuery } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import VehicleDetailsHeader from './components/header';
import VehicleDetailsBody from './components/body';
import Footer from './components/footer';

const VehicleDetailView = () => {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenModal, setShouldOpenModal] = useState(false);
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const vehicleId = params?.id?.[0] as string | undefined;

  useEffect(() => {
    if (
      vehicleId &&
      (pathname as string) === routes.fsManager.vehicles.details(vehicleId)
    ) {
      setShouldOpenModal(true);
    } else {
      setShouldOpenModal(false);
    }
  }, [pathname, vehicleId]);

  const handleClose = useCallback(() => {
    closeModal();
    router.push(routes.fsManager.vehicles.index);
  }, [closeModal, router]);

  useEffect(() => {
    if (shouldOpenModal && vehicleId) {
      openModal(
        <VehicleView vehicleId={vehicleId} onClose={handleClose} />,
        {
          size: '5xl',
          className: 'max-w-[1710px]',
          isDismissible: false,
        }
      );
    }
  }, [shouldOpenModal, vehicleId]);

  return null;
};

export default VehicleDetailView;

export function VehicleView(props: {
  vehicle?: TVehicle;
  vehicleId?: string;
  onClose?: VoidFunction;
}) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const hasShownErrorRef = useRef(false);

  // Derive ID from either the vehicle object or the explicit vehicleId prop
  const id = props.vehicle?.id || props.vehicleId;

  // Fetch the vehicle from database
  const vehicleQuery = useQuery({
    queryKey: ['vehicle', id ?? ''],
    queryFn: async () => {
      const response = await vehicleApi.getOne(id!);
      return response;
    },
    enabled: !!id,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  // Handle error with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (vehicleQuery.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      const error = vehicleQuery.error as any;
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.loadVehicle');
      showError(errorMessage, { title: t('error') });
    }
    if (!vehicleQuery.error) {
      hasShownErrorRef.current = false;
    }
  }, [vehicleQuery.error, t, showError]);

  // Only show loading spinner on initial fetch (when no cached data exists)
  // Background refetches keep showing existing data for better UX
  const isLoading = vehicleQuery.isLoading;

  return (
    <div className="relative flex h-[90vh] w-full flex-col px-[5px]">
      {/* Header - fixed at top */}
      <div className="flex-none">
        <VehicleDetailsHeader
          isLoading={isLoading}
          vehicle={vehicleQuery.data?.data}
          refresh={vehicleQuery.refetch}
        />
      </div>
      {/* Body - scrollable, flex-1 with min-h-0 for Safari */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <VehicleDetailsBody
          vehicle={vehicleQuery.data?.data}
          isLoading={isLoading}
        />
      </div>
      {/* Footer - fixed at bottom, flex-none prevents Safari shrinking */}
      <div className="flex-none">
        <Footer
          vehicle={vehicleQuery.data?.data as TVehicle}
          onClose={props.onClose}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
