'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
// import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import CreateUpdateInstructorView from './create-edit/components/container';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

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
  const { closeModal } = useStackedModal();

  return (
    <>
      <PageHeader {...props}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            disabled
            data={data}
            fileName={fileName}
            header={header}
          />
          {/* <ImportButton title={'Datei importieren'} /> */}
          <ModalButton
            title="Fahrlehrer anlegen"
            label="Fahrlehrer anlegen"
            customSize="1710px"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            permission="CREATE_INSTRUCTORS"
            noPadding={false}
            view={
              <CreateUpdateInstructorView
                onClose={closeModal}
                className="max-w-[1710px]"
              />
            }
          />
        </div>
      </PageHeader>

      {children}
    </>
  );
}
