'use client';

import ClassTable from './classes-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { PiPlusBold } from 'react-icons/pi';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import SelectsSection from './components/selects-section';
import { useQuery } from '@tanstack/react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useTheme } from 'next-themes';
import ModalButton from '../modal-button';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const CreateUpdateClassModalView = dynamic(
  () => import('./modal/classes/create-update-classes')
);

export default function ClassesView() {
  const { openModal, closeModal } = useStackedModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState('');
  const store = useClassStore();
  const params = useParams();
  const pathname = usePathname();
  const theme = useTheme();
  const { showError } = useFeedbackModal();

  // Fetch classes
  const classes = useQuery({
    queryKey: [QUERY_KEYS.CLASSES],
    queryFn: classApi.getAll,
  });

  // Update store when data is fetched
  useEffect(() => {
    if (classes.data) {
      store.setClasses(classes.data.data);
    }
  }, [classes.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle error
  useEffect(() => {
    if (classes.isError) {
      showError('Fehler beim Laden der Klassendaten!', { title: 'Fehler' });
    }
  }, [classes.isError, showError]);

  // Update id when params change
  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]); // Added pathname as a dependency

  // Check route and set modal states
  useEffect(() => {
    if (pathname === routes.fsManager.masterData.classes.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.masterData.classes.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id, pathname]); // Added id and pathname as dependencies

  // Open modals based on state
  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal(<CreateUpdateClassModalView />, {
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    }
    if (shouldOpenEditModal) {
      const classData = store.getClass(id);
      if (classData) {
        openModal(<CreateUpdateClassModalView class={classData} />, {
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldOpenCreateModal, shouldOpenEditModal, id]); // Added id, openModal, and store

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Klassen"
        description="Alle Führerscheinklassen verwalten"
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ModalButton
            title="Klasse anlegen"
            label="Klasse anlegen"
            modalClassName="dark:bg-gray-30 max-w-[600px]"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            view={<CreateUpdateClassModalView onClose={closeModal} />}
          />
        </div>
      </HorizontalFormBlockWrapper>

      <div className={'border-b border-dashed border-gray-300 py-10 '}>
        {classes.isPending ? (
          <LoadingSpinner label="Daten laden..." />
        ) : (
          <SelectsSection />
        )}
      </div>

      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Alle Klassen"
        description="Übersicht über alle Klassen. Hier kannst du Klassen bearbeiten, aktualisieren und löschen."
        descriptionClassName="max-w-[352px]"
        className="border-0 pb-0"
      >
        <ClassTable
          loading={classes.isPending}
          data={classes.isError ? [] : store.classes}
          className="mt-9 @xs:col-span-full"
        />
      </HorizontalFormBlockWrapper>
    </div>
  );
}
