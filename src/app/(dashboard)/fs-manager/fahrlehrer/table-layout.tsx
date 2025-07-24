'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
// import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import CreateUpdateInstructorView from './create-edit/components/container';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';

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
  const { closeModal } = useCustomModal();

  return (
    <>
      <PageHeader {...props}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton data={data} fileName={fileName} header={header} />
          {/* <ImportButton title={'Datei importieren'} /> */}
          <ModalButton
            title="Fahrlehrer anlegen"
            label="Fahrlehrer anlegen"
            customSize="1900px"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            view={
              <CreateUpdateInstructorView
                onClose={closeModal}
                className="max-w-[1900px]"
              />
            }
          />
        </div>
      </PageHeader>

      {children}
    </>
  );
}
