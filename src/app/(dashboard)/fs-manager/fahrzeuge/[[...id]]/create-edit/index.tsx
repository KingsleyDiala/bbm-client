'use client';
import React, { useEffect, useState } from 'react';
import { useCustomModal as useModal } from '@/app/shared/modal-views/use-custom-modal';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import { useQuery } from 'react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import toast from 'react-hot-toast';
import { useTheme } from 'next-themes';

const CreateEditVehicleModal: React.FC = () => {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useVehicleStore();
  const createUrl = routes.fsManager.fahrzeuge.create;
  const editUrl = routes.fsManager.fahrzeuge.update(id);
  const theme = useTheme();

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

  useEffect(() => {
    if (pathname === createUrl) {
      setShouldOpenCreateModal(true);
    } else if (pathname === editUrl) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }
  }, [editUrl, createUrl]);

  useEffect(() => {
    // Set the id if it exists
    if (params['id']) {
      setId(params['id'][0]);
    }

    const vehicle = store.getVehicle(id);

    // If the url is the create or edit url, open the modal respectively
    if (shouldOpenCreateModal) {
      openModal({
        view: <View />,
        size: '4xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    } else if (shouldOpenEditModal && vehicle) {
      openModal({
        view: <View vehicle={vehicle} />,
        size: '4xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.vehicles]);

  return null;
};

export default CreateEditVehicleModal;
