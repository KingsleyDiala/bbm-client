'use client';

import { Button } from '@/components/ui/button';
import ClassTable from './classes-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import SelectsSection from './components/selects-section';
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useTheme } from 'next-themes';

const CreateUpdateClassModalView = dynamic(
  () => import('./modal/classes/create-update-classes')
);

export default function ClassesView() {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] = useState(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] = useState(false);
  const [id, setId] = useState('');
  const store = useClassStore();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();

  // Fetch classes
  const classes = useQuery('classes', classApi.getAll, {
    onSuccess: (data) => {
      store.setClasses(data.data);
    },
    onError: () => {
      toast.error('Fehler beim Laden der Klassendaten!');
    },
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000),
  });

  // Update id when params change
  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]); // Added pathname as a dependency

  // Check route and set modal states
  useEffect(() => {
    if (pathname === routes.fsManager.stammdaten.classes.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.stammdaten.classes.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id, pathname]); // Added id and pathname as dependencies

  // Open modals based on state
  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal({
        view: <CreateUpdateClassModalView />,
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    }
    if (shouldOpenEditModal) {
      const classData = store.getClass(id);
      if (classData) {
        openModal({
          view: <CreateUpdateClassModalView class={classData} />,
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        });
      }
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, id, store]); // Added id, openModal, and store

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Klassen"
        description="Alle Führerscheinklassen verwalten"
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <Button
            type="button"
            className="bg-primary hover:bg-primary-dark dark:bg-primary dark:text-white"
            onClick={() =>
              router.push(routes.fsManager.stammdaten.classes.create)
            }
          >
            <PiPlusBold className="me-1.5 h-4 w-4" />
            Klasse anlegen
          </Button>
        </div>
      </HorizontalFormBlockWrapper>

      <div className={'border-b border-dashed border-gray-300 py-10 '}>
        {classes.isLoading ? (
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
          loading={classes.isLoading}
          data={classes.isError ? [] : store.classes}
          className="mt-9 @xs:col-span-full"
        />
      </HorizontalFormBlockWrapper>
    </div>
  );
}
