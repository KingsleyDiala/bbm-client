'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { Button } from '@/components/ui/button';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import dynamic from 'next/dynamic';

const CreateStudentFormView = dynamic(
  () => import('../fs-manager/fahrschueler/create-edit/components/container'),
  { ssr: false }
);

type TableLayoutProps = {
  data: unknown[];
  header: string;
  fileName: string;
} & PageHeaderTypes;

export default function TableLayout({
  data,
  header,
  fileName,
  children,
  ...props
}: React.PropsWithChildren<TableLayoutProps>) {
  const { openModal, closeModal } = useCustomModal();

  // Handle opening form
  const handleCreateStudent = () => {
    openModal({
      view: <CreateStudentFormView onClose={closeModal} />,
      size: '5xl',
      className: 'max-w-[1600px]',
      isDismissible: false,
    });
  };
  return (
    <>
      <PageHeader {...props}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton data={data} fileName={fileName} header={header} />
          <ImportButton title={'Import File'} />
          <Button
            title="New Student"
            className="bg-primary hover:bg-primary-dark dark:text-gray-800 active:dark:bg-primary"
            onClick={handleCreateStudent}
          >
            <PiPlusBold className="me-1.5 " />
            Schüler anlegen
          </Button>
        </div>
      </PageHeader>

      {children}
    </>
  );
}
