'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
import ImportButton from '@/app/shared/import-button';
import ExportButton from '@/app/shared/export-button';
import { Button } from '@/components/ui/button';
import { PiPlusBold } from 'react-icons/pi';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import React from 'react';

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
  const router = useRouter();
  return (
    <>
      <PageHeader {...props}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton data={data} fileName={fileName} header={header} />
          <ImportButton title={'Datei importieren'} />
          <Button
            title="New instructor"
            className="bg-primary hover:bg-primary-dark dark:text-gray-800 active:dark:bg-primary"
            onClick={() => router.push(routes.fsManager.fahrlehrer.create)}
          >
            <PiPlusBold className="me-1.5 " />
            Fahrlehrer anlegen
          </Button>
        </div>
      </PageHeader>

      {children}
    </>
  );
}
