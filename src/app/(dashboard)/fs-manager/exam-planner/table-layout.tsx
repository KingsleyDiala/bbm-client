'use client';

import PageHeader, { PageHeaderTypes } from '@/app/shared/page-header';
import { PiPlusBold } from 'react-icons/pi';
import React from 'react';
import ModalButton from '@/app/shared/modal-button';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import ExamPlannerContainerView from './[[...id]]/create-edit/components/container';
import { useCommonTranslation } from '@/hooks/use-translation';

export default function TableLayout({
  children,
  ...props
}: React.PropsWithChildren<PageHeaderTypes>) {
  const { closeModal } = useStackedModal();
  const { t } = useCommonTranslation();

  const createLabel = t('examPlannerTable.createExam');

  return (
    <>
      <PageHeader title={props.title} breadcrumb={props.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ModalButton
            title={createLabel}
            noPadding={false}
            label={createLabel}
            customSize="1000px"
            icon={<PiPlusBold className="me-1.5 " />}
            color="primary"
            view={<ExamPlannerContainerView onClose={closeModal} />}
          />
        </div>
      </PageHeader>

      {children}
    </>
  );
}
