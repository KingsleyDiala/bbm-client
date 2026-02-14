'use client';
import React, { useEffect, useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { usePathname, useParams } from 'next/navigation';
import { routes } from '@/config/routes';
import View from './components/container';
import { useQuery } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { QUERY_KEYS } from '@/config/query-config';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const CreateEditVehicleModal: React.FC = () => {
  const { openModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState<string>('');
  const pathname = usePathname();
  const params = useParams();
  const store = useVehicleStore();
  const createUrl = routes.fsManager.vehicles.create;
  const editUrl = routes.fsManager.vehicles.update(id);

  // Fetch vehicles
  const vehiclesQuery = useQuery({
    queryKey: [QUERY_KEYS.VEHICLES],
    queryFn: vehicleApi.getAll,
  });

  // Handle vehicles query success/error
  useEffect(() => {
    if (vehiclesQuery.data) {
      store.setVehicles(vehiclesQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehiclesQuery.data]);

  useEffect(() => {
    if (vehiclesQuery.error) {
      showError('Fehler beim Abrufen von Daten.', { title: 'Fehler' });
    }
  }, [vehiclesQuery.error, showError]);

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
      openModal(<View />, {
        size: '4xl',
      });
    } else if (shouldOpenEditModal && vehicle) {
      openModal(<View vehicle={vehicle} />, {
        size: '4xl',
      });
    }
  }, [params, shouldOpenCreateModal, shouldOpenEditModal, store.vehicles]);

  return null;
};

export default CreateEditVehicleModal;
