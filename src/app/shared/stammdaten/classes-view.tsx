'use client';

import { Button } from '@/components/ui/button';
import ClassTable from './classes-template/table';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { usePathname, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import SelectsSection from './components/selects-section';

const AddClassModalView = dynamic(() => import('./modal/classes/add-class'));
const EditClassModalView = dynamic(() => import('./modal/classes/edit-class'));

export default function ClassesView() {
  const { openModal } = useModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useClassStore();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();

  const isLoading = store.isClassLoading;
  const error = store.classError;
  const data = store.classes;

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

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
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal({ view: <AddClassModalView /> });
    }
    if (shouldOpenEditModal) {
      openModal({ view: <EditClassModalView /> });
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    console.log(error);
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Empty
          image={<EmptyProductBoxIcon />}
          text="Es ist ein Fehler aufgetreten. Bitte versuch es später noch einmal."
        />
      </div>
    );
  }

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="Classes"
        description="Führerscheinklassen verwalten"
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
        <SelectsSection />
      </div>

      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title="All Classes"
        description="Overview of all classes. Edit, update and delete classes here."
        descriptionClassName="max-w-[352px]"
        className="border-0 pb-0"
      >
        <ClassTable data={data} className="mt-9 @xs:col-span-full" />
      </HorizontalFormBlockWrapper>
    </div>
  );
}
